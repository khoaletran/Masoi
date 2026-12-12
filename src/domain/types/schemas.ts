import { z } from 'zod';

export const ExpansionSchema = z.enum([
  'base_villager',
  'base_werewolf',
  'base_switching',
  'base_third_party',
  'wolf_pack',
  'hunting_party',
  'urban_legends',
  'night_terrors',
  'classic_movie_monster',
]);

export const FactionSchema = z.enum(['villager', 'werewolf', 'third_party', 'lovers']);

export const NarrationStyleSchema = z.enum([
  'horror',
  'detective',
  'fairytale',
  'vietnamese_village',
  'humorous',
  'concise',
]);

export const TtsEngineModeSchema = z.enum(['auto', 'offline_pack', 'device_tts']);

export const TtsNeuralVoiceChoiceSchema = z.enum([
  'auto',
  'vi-VN-NamMinhNeural',
  'vi-VN-HoaiMyNeural',
]);

export const GameConfigSchema = z.object({
  playerCount: z.number().int().min(5).max(15),
  players: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1).max(30),
        seatIndex: z.number().int().min(0),
      }),
    )
    .min(5)
    .max(15),
  playStyle: z.enum(['classic', 'tactical', 'chaos']),
  experience: z.enum(['beginner', 'intermediate', 'advanced']),
  enabledExpansions: z.array(ExpansionSchema),
  turnDurationSeconds: z.number().int().min(5).max(60),
  discussionDurationSeconds: z.number().int().min(30).max(1200),
  revealRoleOnDeath: z.boolean(),
  narrationStyle: NarrationStyleSchema,
  enableAudio: z.boolean(),
  enableTTS: z.boolean(),
  wolfTieBreaker: z.enum(['random', 'no_kill']),
  firstNightRule: z.enum(['standard', 'no_wolf_kill']),
  sequentialWolfProposal: z.boolean(),
  allowWolfSkip: z.boolean(),
  dayVotingMode: z.enum(['quick', 'accurate']),
  strictBlindTimer: z.boolean(),
  reducedMotion: z.boolean(),
  seed: z.number().int(),
  storyId: z.string().min(1).optional(),
});

export const AppSettingsSchema = z.object({
  narrationStyle: NarrationStyleSchema,
  enableAudio: z.boolean(),
  audioVolume: z.number().min(0).max(1),
  enableTTS: z.boolean(),
  ttsEngineMode: TtsEngineModeSchema.default('auto'),
  ttsNeuralVoice: TtsNeuralVoiceChoiceSchema.default('auto'),
  ttsRate: z.number().min(0.6).max(1.5),
  ttsVoiceURI: z.string().nullable(),
  strictBlindTimer: z.boolean(),
  reducedMotion: z.boolean(),
  defaultTurnDurationSeconds: z.number().int().min(5).max(60),
  defaultDiscussionDurationSeconds: z.number().int().min(30).max(1200),
  lastStoryId: z.string().nullable().optional(),
});

export const CardInventorySchema = z.record(z.string(), z.number().int().min(0).max(99));

export const GameStatePersistedSchema = z.object({
  sessionId: z.string().min(1),
  createdAt: z.number(),
  updatedAt: z.number(),
  config: GameConfigSchema,
  publicDeck: z.record(z.string(), z.number().int().min(0)),
  phase: z.string().min(1),
  nightNumber: z.number().int().min(0),
  dayNumber: z.number().int().min(0),
  prngState: z.number(),
  players: z.array(z.record(z.string(), z.unknown())),
});
