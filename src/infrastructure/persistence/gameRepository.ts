import { DEFAULT_CARD_INVENTORY } from '@/data/roles';
import { computeDeckHash } from '@/domain/balance';
import type {
  AppSettings,
  CardInventory,
  DeckAllocation,
  GameState,
  PlayStyle,
} from '@/domain/types';
import { AppSettingsSchema, CardInventorySchema, GameStatePersistedSchema } from '@/domain/types';
import {
  db,
  type StoredDeckPresetRecord,
  type StoredGameSessionRecord,
  type WolfHostDB,
} from '@/infrastructure/database/db';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  narrationStyle: 'horror',
  enableAudio: true,
  audioVolume: 0.55,
  enableTTS: true,
  ttsEngineMode: 'auto',
  ttsNeuralVoice: 'auto',
  ttsRate: 1.0,
  ttsVoiceURI: null,
  strictBlindTimer: true,
  reducedMotion: false,
  defaultTurnDurationSeconds: 15,
  defaultDiscussionDurationSeconds: 180,
  lastStoryId: null,
};

export interface RealStatisticsSummary {
  totalGames: number;
  averageDurationMinutes: number;
  averageRounds: number;
  villagerWins: number;
  werewolfWins: number;
  thirdPartyWins: number;
  recentDeckHashes: string[];
  completedSessions: StoredGameSessionRecord[];
}

export class GameRepository {
  private database: WolfHostDB;

  constructor(database: WolfHostDB = db) {
    this.database = database;
  }

  async getSettings(): Promise<AppSettings> {
    const record = await this.database.settings.get('primary');
    if (!record) return { ...DEFAULT_APP_SETTINGS };
    const parsed = AppSettingsSchema.safeParse(record.settings);
    return parsed.success ? parsed.data : { ...DEFAULT_APP_SETTINGS };
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    await this.database.settings.put({
      id: 'primary',
      settings,
      updatedAt: Date.now(),
    });
  }

  async getCardInventory(): Promise<CardInventory> {
    const record = await this.database.cardInventory.get('primary');
    if (!record) return { ...DEFAULT_CARD_INVENTORY };
    const parsed = CardInventorySchema.safeParse(record.inventory);
    if (!parsed.success) return { ...DEFAULT_CARD_INVENTORY };
    return { ...DEFAULT_CARD_INVENTORY, ...parsed.data };
  }

  async saveCardInventory(inventory: CardInventory): Promise<void> {
    await this.database.cardInventory.put({
      id: 'primary',
      inventory,
      updatedAt: Date.now(),
    });
  }

  async saveSnapshot(state: GameState): Promise<void> {
    const status: StoredGameSessionRecord['status'] =
      state.phase === 'GAME_OVER' ? 'completed' : 'active';
    const deckHash = computeDeckHash(state.publicDeck);
    const durationSeconds = Math.max(1, Math.round((state.updatedAt - state.createdAt) / 1000));
    const roundsPlayed = Math.max(state.nightNumber, state.dayNumber);

    await this.database.transaction(
      'rw',
      [this.database.gameSessions, this.database.snapshots, this.database.gameEvents],
      async () => {
        await this.database.gameSessions.put({
          sessionId: state.sessionId,
          createdAt: state.createdAt,
          updatedAt: state.updatedAt,
          status,
          playerCount: state.players.length,
          playStyle: state.config.playStyle,
          deckHash,
          publicDeck: state.publicDeck,
          durationSeconds,
          roundsPlayed,
          result: state.result,
        });

        await this.database.snapshots.put({
          sessionId: state.sessionId,
          updatedAt: state.updatedAt,
          state,
        });

        const existingEventIds = new Set(
          (
            await this.database.gameEvents
              .where('sessionId')
              .equals(state.sessionId)
              .primaryKeys()
          ).map(String),
        );
        const newEvents = state.eventLog
          .filter((ev) => !existingEventIds.has(`${state.sessionId}:${ev.id}`))
          .map((ev) => ({
            id: `${state.sessionId}:${ev.id}`,
            sessionId: state.sessionId,
            timestamp: ev.timestamp,
            event: ev,
          }));
        if (newEvents.length > 0) {
          await this.database.gameEvents.bulkPut(newEvents);
        }
      },
    );
  }

  // Restoring an unfinished session ALWAYS forces the neutral Recovery Curtain first.
  async loadActiveSnapshot(): Promise<GameState | null> {
    const activeSessions = await this.database.gameSessions
      .where('status')
      .equals('active')
      .reverse()
      .sortBy('updatedAt');

    const latest = activeSessions[0];
    if (!latest) return null;

    const snapshot = await this.database.snapshots.get(latest.sessionId);
    if (!snapshot) return null;

    const valid = GameStatePersistedSchema.safeParse(snapshot.state);
    if (!valid.success) return null;

    return {
      ...snapshot.state,
      requiresRecoveryCurtain: true,
    };
  }

  async loadSessionSnapshot(sessionId: string): Promise<GameState | null> {
    const snapshot = await this.database.snapshots.get(sessionId);
    if (!snapshot) return null;
    return snapshot.state;
  }

  async abandonActiveSessions(): Promise<void> {
    const active = await this.database.gameSessions.where('status').equals('active').toArray();
    for (const s of active) {
      await this.database.gameSessions.update(s.sessionId, {
        status: 'abandoned',
        updatedAt: Date.now(),
      });
    }
  }

  async getStatisticsSummary(): Promise<RealStatisticsSummary> {
    const completed = await this.database.gameSessions
      .where('status')
      .equals('completed')
      .reverse()
      .sortBy('updatedAt');

    const totalGames = completed.length;
    if (totalGames === 0) {
      return {
        totalGames: 0,
        averageDurationMinutes: 0,
        averageRounds: 0,
        villagerWins: 0,
        werewolfWins: 0,
        thirdPartyWins: 0,
        recentDeckHashes: [],
        completedSessions: [],
      };
    }

    let villagerWins = 0;
    let werewolfWins = 0;
    let thirdPartyWins = 0;
    let totalDurationSec = 0;
    let totalRounds = 0;

    for (const s of completed) {
      totalDurationSec += s.durationSeconds;
      totalRounds += s.roundsPlayed;
      const winners = s.result?.winners ?? [];
      if (winners.some((w) => w.faction === 'villager')) villagerWins += 1;
      if (winners.some((w) => w.faction === 'werewolf')) werewolfWins += 1;
      if (
        winners.some(
          (w) =>
            w.faction === 'third_party' || w.faction === 'solo' || w.faction === 'lovers',
        )
      ) {
        thirdPartyWins += 1;
      }
    }

    return {
      totalGames,
      averageDurationMinutes: Math.max(1, Math.round(totalDurationSec / totalGames / 60)),
      averageRounds: Number((totalRounds / totalGames).toFixed(1)),
      villagerWins,
      werewolfWins,
      thirdPartyWins,
      recentDeckHashes: completed.slice(0, 5).map((s) => s.deckHash),
      completedSessions: completed,
    };
  }

  async saveCustomPreset(
    name: string,
    playerCount: number,
    playStyle: PlayStyle,
    allocation: DeckAllocation,
  ): Promise<StoredDeckPresetRecord> {
    const record: StoredDeckPresetRecord = {
      id: `preset_${Date.now()}`,
      name,
      playerCount,
      playStyle,
      allocation,
      createdAt: Date.now(),
    };
    await this.database.deckPresets.put(record);
    return record;
  }

  async listCustomPresets(): Promise<StoredDeckPresetRecord[]> {
    return this.database.deckPresets.orderBy('createdAt').reverse().toArray();
  }

  async clearAllData(): Promise<void> {
    await this.database.transaction(
      'rw',
      [
        this.database.cardInventory,
        this.database.settings,
        this.database.deckPresets,
        this.database.gameSessions,
        this.database.snapshots,
        this.database.gameEvents,
      ],
      async () => {
        await Promise.all([
          this.database.cardInventory.clear(),
          this.database.settings.clear(),
          this.database.deckPresets.clear(),
          this.database.gameSessions.clear(),
          this.database.snapshots.clear(),
          this.database.gameEvents.clear(),
        ]);
      },
    );
  }
}

export const gameRepository = new GameRepository();
