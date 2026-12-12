import type { Expansion } from './role';

export type PlayStyle = 'classic' | 'tactical' | 'chaos';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type WolfTieBreaker = 'random' | 'no_kill';

export type FirstNightRule = 'standard' | 'no_wolf_kill';

export type NarrationStyle =
  | 'horror'
  | 'detective'
  | 'fairytale'
  | 'vietnamese_village'
  | 'humorous'
  | 'concise';

export type TtsEngineMode = 'auto' | 'offline_pack' | 'device_tts';

export type TtsNeuralVoiceChoice =
  | 'auto'
  | 'vi-VN-NamMinhNeural'
  | 'vi-VN-HoaiMyNeural';

export type DayVotingMode = 'quick' | 'accurate';

export interface PlayerSetupEntry {
  id: string;
  name: string;
  seatIndex: number;
}

export interface GameConfig {
  playerCount: number;
  players: PlayerSetupEntry[];
  playStyle: PlayStyle;
  experience: ExperienceLevel;
  enabledExpansions: Expansion[];
  turnDurationSeconds: number;
  discussionDurationSeconds: number;
  revealRoleOnDeath: boolean;
  narrationStyle: NarrationStyle;
  enableAudio: boolean;
  enableTTS: boolean;
  wolfTieBreaker: WolfTieBreaker;
  firstNightRule: FirstNightRule;
  sequentialWolfProposal: boolean;
  allowWolfSkip: boolean;
  dayVotingMode: DayVotingMode;
  strictBlindTimer: boolean;
  reducedMotion: boolean;
  seed: number;
  storyId?: string;
}

export interface AppSettings {
  narrationStyle: NarrationStyle;
  enableAudio: boolean;
  audioVolume: number;
  enableTTS: boolean;
  ttsEngineMode: TtsEngineMode;
  ttsNeuralVoice: TtsNeuralVoiceChoice;
  ttsRate: number;
  ttsVoiceURI: string | null;
  strictBlindTimer: boolean;
  reducedMotion: boolean;
  defaultTurnDurationSeconds: number;
  defaultDiscussionDurationSeconds: number;
  lastStoryId?: string | null;
}
