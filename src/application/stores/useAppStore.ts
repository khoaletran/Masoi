import { create } from 'zustand';
import {
  createGameActor,
  type BlindTurnSubStep,
  type GameMachineEvent,
} from '@/application/state-machine/gameMachine';
import type { OfflineNarrationClipKey } from '@/data/narration/offlineAudioManifest';
import { pickRandomStoryScenario } from '@/data/narration/stories';
import { renderNarrationLine } from '@/data/narration/templates';
import { DEFAULT_CARD_INVENTORY } from '@/data/roles';
import { createInitialGameState, type SubmitBlindActionInput } from '@/domain/game';
import type {
  AppSettings,
  CardInventory,
  DeckAllocation,
  GameConfig,
  GameState,
  PlayerSetupEntry,
} from '@/domain/types';
import { audioEngine } from '@/infrastructure/audio/audioEngine';
import {
  DEFAULT_APP_SETTINGS,
  gameRepository,
} from '@/infrastructure/persistence/gameRepository';
import {
  speechEngine,
  type SpeechPlaybackSource,
} from '@/infrastructure/speech/speechEngine';

export function buildDefaultPlayers(count: number): PlayerSetupEntry[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `p_${idx + 1}`,
    name: `Ghế ${idx + 1}`,
    seatIndex: idx,
  }));
}

export function createDefaultConfig(settings: AppSettings): GameConfig {
  return {
    playerCount: 6,
    players: buildDefaultPlayers(6),
    playStyle: 'classic',
    experience: 'beginner',
    enabledExpansions: [
      'base_villager',
      'base_werewolf',
      'base_switching',
      'base_third_party',
    ],
    turnDurationSeconds: settings.defaultTurnDurationSeconds,
    discussionDurationSeconds: settings.defaultDiscussionDurationSeconds,
    revealRoleOnDeath: true,
    narrationStyle: settings.narrationStyle,
    enableAudio: settings.enableAudio,
    enableTTS: settings.enableTTS,
    wolfTieBreaker: 'random',
    firstNightRule: 'standard',
    sequentialWolfProposal: false,
    allowWolfSkip: true,
    dayVotingMode: 'quick',
    strictBlindTimer: settings.strictBlindTimer,
    reducedMotion: settings.reducedMotion,
    seed: Date.now() >>> 0,
  };
}

export type BlindUiStep = BlindTurnSubStep;
export type ReactionUiStep = 'HANDOFF' | 'ACTION';

type GameActorInstance = ReturnType<typeof createGameActor>;

export interface NarrateOptions {
  offlineClipKey?: OfflineNarrationClipKey;
}

interface AppStoreState {
  initialized: boolean;
  settings: AppSettings;
  inventory: CardInventory;
  setupDraft: GameConfig;
  selectedDeck: DeckAllocation | null;
  activeGame: GameState | null;
  machineStateName: string;
  blindUiStep: BlindUiStep;
  reactionUiStep: ReactionUiStep;
  currentSubtitle: string | null;
  speechSource: SpeechPlaybackSource | null;
  isSpeechLoading: boolean;
  lastOfflineClipKey: OfflineNarrationClipKey | undefined;

  initialize: () => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  updateInventory: (next: CardInventory) => Promise<void>;
  resetInventory: () => Promise<void>;
  updateSetupDraft: (partial: Partial<GameConfig>) => void;
  setSelectedDeck: (deck: DeckAllocation) => void;
  startMatchFromSetup: () => Promise<GameState>;
  abandonActiveMatch: () => Promise<void>;
  acknowledgeRecoveryCurtain: () => void;

  // Live match actions driven via XState gameMachine
  registerRoleForPlayer: (playerId: string, roleId: string) => Promise<void>;
  finalizeRoleRegistration: () => Promise<boolean>;
  beginNight: () => Promise<void>;
  revealBlindTurnAction: () => void;
  submitBlindAction: (input: SubmitBlindActionInput) => Promise<void>;
  completeBlindTurn: () => Promise<void>;
  proceedFromDawn: () => Promise<void>;
  revealDeathReaction: () => void;
  submitDeathReactionAction: (playerId: string, targetId: string | null) => Promise<void>;
  openDayVoting: () => Promise<void>;
  resolveQuickVote: (targetId: string | null) => Promise<void>;
  resolveAccurateVote: (ballots: Record<string, string | null>) => Promise<void>;
  narrate: (text: string, options?: NarrateOptions) => void;
}

let activeActor: GameActorInstance | null = null;

function dispatchMachine(event: GameMachineEvent): {
  game: GameState;
  machineStateName: string;
  blindUiStep: BlindUiStep;
  reactionUiStep: ReactionUiStep;
} {
  if (!activeActor) {
    throw new Error('Không có trận đấu đang hoạt động.');
  }
  activeActor.send(event);
  const snap = activeActor.getSnapshot();
  return {
    game: snap.context.game,
    machineStateName: String(snap.value),
    blindUiStep: snap.context.blindSubStep,
    reactionUiStep: snap.context.reactionSubStep,
  };
}

export const useAppStore = create<AppStoreState>((set, get) => ({
  initialized: false,
  settings: DEFAULT_APP_SETTINGS,
  inventory: DEFAULT_CARD_INVENTORY,
  setupDraft: createDefaultConfig(DEFAULT_APP_SETTINGS),
  selectedDeck: null,
  activeGame: null,
  machineStateName: 'idle',
  blindUiStep: 'HANDOFF',
  reactionUiStep: 'HANDOFF',
  currentSubtitle: null,
  speechSource: null,
  isSpeechLoading: false,
  lastOfflineClipKey: undefined,

  initialize: async () => {
    if (get().initialized) return;

    speechEngine.subscribeStatus((st) => {
      set({
        currentSubtitle: st.subtitle,
        speechSource: st.source,
        isSpeechLoading: st.isLoading,
      });
    });

    const [settings, inventory, active] = await Promise.all([
      gameRepository.getSettings(),
      gameRepository.getCardInventory(),
      gameRepository.loadActiveSnapshot(),
    ]);

    audioEngine.configure(settings.enableAudio, settings.audioVolume);

    if (active) {
      activeActor = createGameActor(active);
      const snap = activeActor.getSnapshot();
      set({
        initialized: true,
        settings,
        inventory,
        setupDraft: createDefaultConfig(settings),
        activeGame: snap.context.game,
        machineStateName: String(snap.value),
        blindUiStep: snap.context.blindSubStep,
        reactionUiStep: snap.context.reactionSubStep,
      });
      return;
    }

    set({
      initialized: true,
      settings,
      inventory,
      setupDraft: createDefaultConfig(settings),
      activeGame: null,
      machineStateName: 'idle',
      blindUiStep: 'HANDOFF',
      reactionUiStep: 'HANDOFF',
    });
  },

  updateSettings: async (partial) => {
    const next = { ...get().settings, ...partial };
    audioEngine.configure(next.enableAudio, next.audioVolume);
    await gameRepository.saveSettings(next);
    const active = get().activeGame;
    if (next.enableAudio && active && active.phase !== 'GAME_OVER' && !active.requiresRecoveryCurtain) {
      if (active.phase === 'NIGHT_INTRO' || active.phase === 'NIGHT_BLIND_TURN') {
        audioEngine.startAmbience('night');
      } else if (
        active.phase === 'DAWN_REVEAL' ||
        active.phase === 'DEATH_REACTION' ||
        active.phase === 'DAY_DISCUSSION' ||
        active.phase === 'DAY_VOTING'
      ) {
        audioEngine.startAmbience('day');
      }
    }
    set((state) => ({
      settings: next,
      activeGame: state.activeGame
        ? {
            ...state.activeGame,
            config: {
              ...state.activeGame.config,
              narrationStyle: next.narrationStyle,
              enableAudio: next.enableAudio,
              enableTTS: next.enableTTS,
            },
          }
        : null,
      setupDraft: {
        ...state.setupDraft,
        narrationStyle: next.narrationStyle,
        enableAudio: next.enableAudio,
        enableTTS: next.enableTTS,
        strictBlindTimer: next.strictBlindTimer,
        reducedMotion: next.reducedMotion,
      },
    }));
  },

  updateInventory: async (next) => {
    await gameRepository.saveCardInventory(next);
    set({ inventory: next });
  },

  resetInventory: async () => {
    const base = { ...DEFAULT_CARD_INVENTORY };
    await gameRepository.saveCardInventory(base);
    set({ inventory: base });
  },

  updateSetupDraft: (partial) => {
    set((state) => ({
      setupDraft: { ...state.setupDraft, ...partial },
    }));
  },

  setSelectedDeck: (deck) => {
    set({ selectedDeck: deck });
  },

  startMatchFromSetup: async () => {
    speechEngine.unlock();
    const { setupDraft, selectedDeck, settings } = get();
    if (!selectedDeck) {
      throw new Error('Vui lòng chọn tổ hợp nhân vật trước khi bắt đầu.');
    }
    await gameRepository.abandonActiveSessions();
    if (activeActor) {
      activeActor.stop();
    }
    const pickedStory = pickRandomStoryScenario(settings.lastStoryId ?? null);
    const nextSettings = { ...settings, lastStoryId: pickedStory.id };
    await gameRepository.saveSettings(nextSettings);

    const sessionId = `game_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const initial = createInitialGameState(
      sessionId,
      { ...setupDraft, storyId: pickedStory.id, seed: Date.now() >>> 0 },
      selectedDeck,
    );
    activeActor = createGameActor(initial);
    const snap = activeActor.getSnapshot();
    await gameRepository.saveSnapshot(snap.context.game);
    set({
      settings: nextSettings,
      activeGame: snap.context.game,
      machineStateName: String(snap.value),
      blindUiStep: snap.context.blindSubStep,
      reactionUiStep: snap.context.reactionSubStep,
    });
    return snap.context.game;
  },

  abandonActiveMatch: async () => {
    audioEngine.stopAmbient();
    speechEngine.stop();
    if (activeActor) {
      activeActor.stop();
      activeActor = null;
    }
    await gameRepository.abandonActiveSessions();
    set({
      activeGame: null,
      machineStateName: 'idle',
      blindUiStep: 'HANDOFF',
      reactionUiStep: 'HANDOFF',
    });
  },

  acknowledgeRecoveryCurtain: () => {
    speechEngine.unlock();
    if (!activeActor) return;
    const next = dispatchMachine({ type: 'ACKNOWLEDGE_RECOVERY' });
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
      blindUiStep: next.blindUiStep,
      reactionUiStep: next.reactionUiStep,
    });
  },

  registerRoleForPlayer: async (playerId, roleId) => {
    const next = dispatchMachine({ type: 'REGISTER_ROLE', playerId, roleId });
    await gameRepository.saveSnapshot(next.game);
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
    });
  },

  finalizeRoleRegistration: async () => {
    speechEngine.unlock();
    const next = dispatchMachine({ type: 'VERIFY_REGISTRATION' });
    await gameRepository.saveSnapshot(next.game);
    if (next.game.phase === 'NIGHT_INTRO' && next.game.config.enableAudio) {
      audioEngine.playCue('night_fall');
      audioEngine.startAmbience('night');
    }
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
    });
    return !next.game.registration.mismatchDetected && next.game.phase === 'NIGHT_INTRO';
  },

  beginNight: async () => {
    speechEngine.unlock();
    const next = dispatchMachine({ type: 'START_NIGHT' });
    await gameRepository.saveSnapshot(next.game);
    if (next.game.config.enableAudio) {
      audioEngine.startAmbience('night');
    }

    const { settings } = get();
    if (next.game.config.enableTTS && settings.ttsEngineMode === 'auto') {
      const turnTexts =
        next.game.nightRoundState?.turnOrder.map((pid, idx) => {
          const pName = next.game.players.find((p) => p.id === pid)?.name ?? 'Người chơi';
          return renderNarrationLine(
            next.game.config.narrationStyle,
            'PLAYER_TURN',
            { playerName: pName, nightNumber: next.game.nightNumber },
            idx,
          );
        }) ?? [];
      void speechEngine.prefetch(turnTexts, {
        engineMode: settings.ttsEngineMode,
        neuralVoice: settings.ttsNeuralVoice,
        narrationStyle: next.game.config.narrationStyle,
      });
    }

    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
      blindUiStep: next.blindUiStep,
    });
  },

  revealBlindTurnAction: () => {
    speechEngine.unlock();
    const next = dispatchMachine({ type: 'REVEAL_BLIND_TURN' });
    set({ blindUiStep: next.blindUiStep });
  },

  submitBlindAction: async (input) => {
    const next = dispatchMachine({ type: 'SUBMIT_BLIND_ACTION', input });
    await gameRepository.saveSnapshot(next.game);
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
      blindUiStep: next.blindUiStep,
    });
  },

  completeBlindTurn: async () => {
    const next = dispatchMachine({ type: 'FINISH_BLIND_TURN' });
    if (next.game.phase === 'DAWN_REVEAL') {
      audioEngine.playCue('dawn_bell');
      if (next.game.config.enableAudio) {
        audioEngine.startAmbience('day');
      } else {
        audioEngine.stopAmbient();
      }
    }
    await gameRepository.saveSnapshot(next.game);
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
      blindUiStep: next.blindUiStep,
    });
  },

  proceedFromDawn: async () => {
    const next = dispatchMachine({ type: 'CONTINUE_FROM_DAWN' });
    if (next.game.phase === 'GAME_OVER') {
      audioEngine.stopAmbient();
      audioEngine.playCue('victory');
    }
    await gameRepository.saveSnapshot(next.game);
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
      reactionUiStep: next.reactionUiStep,
    });
  },

  revealDeathReaction: () => {
    const next = dispatchMachine({ type: 'REVEAL_REACTION_TURN' });
    set({ reactionUiStep: next.reactionUiStep });
  },

  submitDeathReactionAction: async (playerId, targetId) => {
    const next = dispatchMachine({ type: 'SUBMIT_REACTION', playerId, targetId });
    if (next.game.phase === 'GAME_OVER') {
      audioEngine.stopAmbient();
      audioEngine.playCue('victory');
    }
    await gameRepository.saveSnapshot(next.game);
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
      reactionUiStep: next.reactionUiStep,
    });
  },

  openDayVoting: async () => {
    const next = dispatchMachine({ type: 'START_DAY_VOTING' });
    await gameRepository.saveSnapshot(next.game);
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
    });
  },

  resolveQuickVote: async (targetId) => {
    const next = dispatchMachine({ type: 'RESOLVE_QUICK_LYNCH', targetId });
    if (next.game.phase === 'GAME_OVER') {
      audioEngine.stopAmbient();
      audioEngine.playCue('victory');
    } else if (next.game.phase === 'NIGHT_INTRO') {
      audioEngine.playCue('night_fall');
      if (next.game.config.enableAudio) {
        audioEngine.startAmbience('night');
      }
    }
    await gameRepository.saveSnapshot(next.game);
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
      reactionUiStep: next.reactionUiStep,
    });
  },

  resolveAccurateVote: async (ballots) => {
    const next = dispatchMachine({ type: 'RESOLVE_ACCURATE_VOTES', ballots });
    if (next.game.phase === 'GAME_OVER') {
      audioEngine.stopAmbient();
      audioEngine.playCue('victory');
    } else if (next.game.phase === 'NIGHT_INTRO') {
      audioEngine.playCue('night_fall');
      if (next.game.config.enableAudio) {
        audioEngine.startAmbience('night');
      }
    }
    await gameRepository.saveSnapshot(next.game);
    set({
      activeGame: next.game,
      machineStateName: next.machineStateName,
      reactionUiStep: next.reactionUiStep,
    });
  },

  narrate: (text, options) => {
    speechEngine.unlock();
    const { settings, activeGame } = get();
    const ttsEnabled = activeGame ? activeGame.config.enableTTS : settings.enableTTS;
    const style = activeGame ? activeGame.config.narrationStyle : settings.narrationStyle;
    set({ lastOfflineClipKey: options?.offlineClipKey });
    speechEngine.speak(text, {
      enabled: ttsEnabled,
      engineMode: settings.ttsEngineMode,
      neuralVoice: settings.ttsNeuralVoice,
      narrationStyle: style,
      rate: settings.ttsRate,
      voiceURI: settings.ttsVoiceURI,
      offlineClipKey: options?.offlineClipKey,
    });
  },
}));
