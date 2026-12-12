import { describe, expect, it } from 'vitest';
import {
  STORY_SCENARIOS,
  getStoryScenarioById,
  pickRandomStoryScenario,
  renderStoryDawnEpisode,
} from '@/data/narration/stories';
import {
  renderNarrationLine,
  type NarrationContext,
  type NarrationEventKey,
} from '@/data/narration/templates';
import {
  AppSettingsSchema,
  GameConfigSchema,
  NarrationStyleSchema,
  type NarrationStyle,
} from '@/domain/types';

const ALL_STYLES: NarrationStyle[] = [
  'horror',
  'detective',
  'fairytale',
  'vietnamese_village',
  'humorous',
  'concise',
];

const LITERARY_STYLES: NarrationStyle[] = [
  'horror',
  'detective',
  'fairytale',
  'vietnamese_village',
  'humorous',
];

const ALL_EVENT_KEYS: NarrationEventKey[] = [
  'GAME_START',
  'NIGHT_FALL',
  'PLAYER_TURN',
  'TURN_COMPLETE',
  'DAWN_PEACEFUL',
  'DAWN_SINGLE_DEATH',
  'DAWN_MULTI_DEATH',
  'DISCUSSION_START',
  'VOTING_START',
  'VOTE_TIE',
  'EXECUTION',
  'NO_EXECUTION',
  'PRINCE_IMMUNITY',
  'GAME_OVER',
];

const FULL_CONTEXT: NarrationContext = {
  nightNumber: 2,
  dayNumber: 2,
  playerName: 'Minh',
  deadNames: ['An', 'Bình'],
  winnerTitle: 'Phe Dân Làng',
};

describe('Narration templates', () => {
  it('accepts detective and all narration styles in NarrationStyleSchema', () => {
    for (const style of ALL_STYLES) {
      expect(NarrationStyleSchema.parse(style)).toBe(style);
    }
  });

  it('renders non-empty lines with no unreplaced placeholders for every style and event', () => {
    for (const style of ALL_STYLES) {
      for (const key of ALL_EVENT_KEYS) {
        for (let offset = 0; offset < 4; offset += 1) {
          const rendered = renderNarrationLine(style, key, FULL_CONTEXT, offset);
          expect(rendered.trim().length).toBeGreaterThan(0);
          expect(rendered).not.toMatch(/\{[a-zA-Z]+\}/);
        }
      }
    }
  });

  it('rotates through multiple distinct variants for literary styles', () => {
    for (const style of LITERARY_STYLES) {
      for (const key of ALL_EVENT_KEYS) {
        const variants = new Set(
          [0, 1, 2, 3].map((offset) => renderNarrationLine(style, key, FULL_CONTEXT, offset)),
        );
        expect(variants.size).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('Story scenarios', () => {
  it('provides at least 6 unique non-empty storylines', () => {
    expect(STORY_SCENARIOS.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(STORY_SCENARIOS.map((s) => s.id));
    expect(ids.size).toBe(STORY_SCENARIOS.length);

    for (const story of STORY_SCENARIOS) {
      expect(story.title.trim().length).toBeGreaterThan(0);
      expect(story.genreLabel.trim().length).toBeGreaterThan(0);
      expect(story.setting.trim().length).toBeGreaterThan(0);
      expect(story.openingNarration.trim().length).toBeGreaterThan(0);
      expect(story.nightHooks.length).toBeGreaterThanOrEqual(2);
      expect(story.dawnPeacefulEpisodes.length).toBeGreaterThanOrEqual(2);
      expect(story.dawnSingleDeathEpisodes.length).toBeGreaterThanOrEqual(3);
      expect(story.dawnMultiDeathEpisodes.length).toBeGreaterThanOrEqual(2);
      expect(story.endingTagline.trim().length).toBeGreaterThan(0);
      expect(getStoryScenarioById(story.id)?.id).toBe(story.id);
    }
    expect(getStoryScenarioById('missing_story')).toBeNull();
  });

  it('renders detailed dawn episodes cleanly for peaceful, single-death, and multi-death nights', () => {
    for (const story of STORY_SCENARIOS) {
      for (let offset = 0; offset < 4; offset += 1) {
        const peaceful = renderStoryDawnEpisode(story, [], 2, offset);
        expect(peaceful.trim().length).toBeGreaterThan(0);
        expect(peaceful).not.toMatch(/\{[a-zA-Z]+\}/);

        const single = renderStoryDawnEpisode(story, ['Số 3'], 2, offset);
        expect(single).toContain('Số 3');
        expect(single).not.toMatch(/\{[a-zA-Z]+\}/);

        const multi = renderStoryDawnEpisode(story, ['Số 3', 'Số 7'], 3, offset);
        expect(multi).toContain('Số 3, Số 7');
        expect(multi).not.toMatch(/\{[a-zA-Z]+\}/);
      }
    }
  });

  it('never picks the most recently played storyline', () => {
    const rngSamples = [0, 0.25, 0.5, 0.75, 0.9999];
    for (const lastStory of STORY_SCENARIOS) {
      for (const sample of rngSamples) {
        const picked = pickRandomStoryScenario(lastStory.id, () => sample);
        expect(picked.id).not.toBe(lastStory.id);
      }
    }

    let previousId: string | null = null;
    for (let i = 0; i < 50; i += 1) {
      const next = pickRandomStoryScenario(previousId);
      if (previousId !== null) {
        expect(next.id).not.toBe(previousId);
      }
      previousId = next.id;
    }
  });

  it('keeps GameConfigSchema and AppSettingsSchema backward-compatible with optional story fields', () => {
    const baseConfig = {
      playerCount: 5,
      players: Array.from({ length: 5 }, (_, idx) => ({
        id: `p_${idx + 1}`,
        name: `Người ${idx + 1}`,
        seatIndex: idx,
      })),
      playStyle: 'classic',
      experience: 'beginner',
      enabledExpansions: ['base_villager', 'base_werewolf'],
      turnDurationSeconds: 15,
      discussionDurationSeconds: 180,
      revealRoleOnDeath: true,
      narrationStyle: 'detective',
      enableAudio: true,
      enableTTS: true,
      wolfTieBreaker: 'random',
      firstNightRule: 'standard',
      sequentialWolfProposal: false,
      allowWolfSkip: true,
      dayVotingMode: 'quick',
      strictBlindTimer: true,
      reducedMotion: false,
      seed: 12345,
    };
    expect(GameConfigSchema.safeParse(baseConfig).success).toBe(true);
    expect(
      GameConfigSchema.safeParse({ ...baseConfig, storyId: STORY_SCENARIOS[0]!.id }).success,
    ).toBe(true);

    const baseSettings = {
      narrationStyle: 'detective',
      enableAudio: true,
      audioVolume: 0.55,
      enableTTS: true,
      ttsRate: 1.0,
      ttsVoiceURI: null,
      strictBlindTimer: true,
      reducedMotion: false,
      defaultTurnDurationSeconds: 15,
      defaultDiscussionDurationSeconds: 180,
    };
    expect(AppSettingsSchema.safeParse(baseSettings).success).toBe(true);
    expect(
      AppSettingsSchema.safeParse({ ...baseSettings, lastStoryId: STORY_SCENARIOS[1]!.id }).success,
    ).toBe(true);
  });
});
