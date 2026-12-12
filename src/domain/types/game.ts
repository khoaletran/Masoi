import type { GameConfig } from './config';
import type { DeckAllocation } from './deck';
import type { DeathCause, GameAction, GameEvent, GamePhase, GameResult, NightRoundType, PublicEventEntry } from './events';
import type { Faction, RecognitionGroup, WinConditionType } from './role';

export interface PlayerRuntimeState {
  id: string;
  name: string;
  seatIndex: number;
  originalRoleId: string;
  currentRoleId: string;
  actualFaction: Faction;
  seerPerceivedAsWolf: boolean;
  recognitionGroup: RecognitionGroup;
  canParticipateInWolfAttack: boolean;
  winConditions: WinConditionType[];
  alive: boolean;
  diedAt: string | null;
  deathCause: DeathCause | null;

  // Ability and effect runtime state
  abilityUses: Record<string, number>;
  lastProtectedTargetId: string | null;
  lastSilencedTargetId: string | null;
  priestShieldActive: boolean;
  princeImmunityUsed: boolean;
  loverPartnerId: string | null;
  doppelgangerTargetId: string | null;
  hoodlumTargetIds: string[];
  inCult: boolean;
  silencedForDay: number | null;
  banishedForDay: number | null;
  delayedDeathOnNight: number | null;
  cursedPendingWolfOnNight: number | null;
  drunkActualRoleId: string | null;
  drunkRevealed: boolean;
}

export interface PendingDeathReaction {
  id: string;
  playerId: string;
  isActualHunter: boolean;
  cause: DeathCause;
  completed: boolean;
}

export interface BlindTurnPromptOption {
  id: string;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}

export interface BlindTurnPrompt {
  playerId: string;
  playerName: string;
  roundType: NightRoundType | 'DEATH_REACTION';
  isDecoy: boolean;
  heading: string;
  instruction: string;
  privateNotice: string | null;
  teammateHintNames: string[];
  wolfProposalHint: string | null;
  witchVictimName: string | null;
  witchHealRemaining: number;
  witchPoisonRemaining: number;
  selectionMode: 'none' | 'single' | 'double' | 'witch_dual' | 'confirm_only';
  allowSkip: boolean;
  skipLabel: string;
  options: BlindTurnPromptOption[];
}

export interface PrivateTurnOutcome {
  playerId: string;
  heading: string;
  summary: string;
  details: string[];
}

export interface NightRoundState {
  roundType: NightRoundType;
  turnOrder: string[];
  currentTurnIndex: number;
  submittedPlayerIds: string[];
  actions: Record<string, GameAction>;
}

export interface DayVotingState {
  lynchAttemptsAllowed: number;
  lynchAttemptNumber: number;
  ballots: Record<string, string | null>;
  revoteCandidateIds: string[] | null;
  lastLynchOutcomeMessage: string | null;
}

export interface RoleRegistrationState {
  currentPlayerIndex: number;
  assignedRoles: Record<string, string>;
  mismatchDetected: boolean;
  attemptCount: number;
}

export interface GameState {
  sessionId: string;
  createdAt: number;
  updatedAt: number;
  config: GameConfig;
  publicDeck: DeckAllocation;
  phase: GamePhase;
  nightNumber: number;
  dayNumber: number;
  prngState: number;
  players: PlayerRuntimeState[];
  registration: RoleRegistrationState;

  // Cross-night and current-night engine state
  plannedNightRounds: NightRoundType[];
  currentRoundIndex: number;
  nightRoundState: NightRoundState | null;
  pendingWolfVictims: string[];
  wolfAttackBlockedUntilNight: number;
  wolfKillSlotsNextNight: number;
  troublemakerTriggeredForDay: number | null;
  drunkSpareRoleId: string | null;

  // Pending reactions & day state
  pendingDeathReactions: PendingDeathReaction[];
  currentReactionIndex: number;
  dawnDeadPlayerIds: string[];
  dayVoting: DayVotingState | null;

  // Logs & outcome
  eventLog: GameEvent[];
  publicLog: PublicEventEntry[];
  lastTurnOutcome: PrivateTurnOutcome | null;
  result: GameResult | null;
  requiresRecoveryCurtain: boolean;
}
