import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  CardInventory,
  DeckAllocation,
  GameEvent,
  GameResult,
  GameState,
  PlayStyle,
} from '@/domain/types';

export interface StoredInventoryRecord {
  id: 'primary';
  inventory: CardInventory;
  updatedAt: number;
}

export interface StoredSettingsRecord {
  id: 'primary';
  settings: AppSettings;
  updatedAt: number;
}

export interface StoredDeckPresetRecord {
  id: string;
  name: string;
  playerCount: number;
  playStyle: PlayStyle;
  allocation: DeckAllocation;
  createdAt: number;
}

export interface StoredGameSessionRecord {
  sessionId: string;
  createdAt: number;
  updatedAt: number;
  status: 'active' | 'completed' | 'abandoned';
  playerCount: number;
  playStyle: PlayStyle;
  deckHash: string;
  publicDeck: DeckAllocation;
  durationSeconds: number;
  roundsPlayed: number;
  result: GameResult | null;
}

export interface StoredSnapshotRecord {
  sessionId: string;
  updatedAt: number;
  state: GameState;
}

export interface StoredEventLogRecord {
  id: string;
  sessionId: string;
  timestamp: number;
  event: GameEvent;
}

export interface StoredTtsAudioRecord {
  cacheKey: string;
  voice: string;
  text: string;
  blob: Blob;
  byteLength: number;
  createdAt: number;
  lastUsedAt: number;
}

export class WolfHostDB extends Dexie {
  cardInventory!: Table<StoredInventoryRecord, string>;
  settings!: Table<StoredSettingsRecord, string>;
  deckPresets!: Table<StoredDeckPresetRecord, string>;
  gameSessions!: Table<StoredGameSessionRecord, string>;
  snapshots!: Table<StoredSnapshotRecord, string>;
  gameEvents!: Table<StoredEventLogRecord, string>;
  ttsAudioCache!: Table<StoredTtsAudioRecord, string>;

  constructor(dbName: string = 'wolfhost_db') {
    super(dbName);
    this.version(1).stores({
      cardInventory: 'id',
      settings: 'id',
      deckPresets: 'id, playerCount, createdAt',
      gameSessions: 'sessionId, status, updatedAt, createdAt',
      snapshots: 'sessionId, updatedAt',
      gameEvents: 'id, sessionId, timestamp',
    });
    this.version(2).stores({
      cardInventory: 'id',
      settings: 'id',
      deckPresets: 'id, playerCount, createdAt',
      gameSessions: 'sessionId, status, updatedAt, createdAt',
      snapshots: 'sessionId, updatedAt',
      gameEvents: 'id, sessionId, timestamp',
      ttsAudioCache: 'cacheKey, voice, lastUsedAt',
    });
  }
}

export const db = new WolfHostDB();
