import { describe, expect, it } from 'vitest';
import {
  ALL_ROLES,
  DEFAULT_CARD_INVENTORY,
  SUPPORTED_ROLES,
  getRoleById,
} from '@/data/roles';
import {
  countDeckCards,
  generateDeckRecommendations,
  scoreDeck,
  validateDeck,
} from '@/domain/balance';
import { SeededRandom } from '@/domain/prng/seededRandom';
import type { DeckAllocation, GameConfig } from '@/domain/types';

function makeTestConfig(overrides: Partial<GameConfig> = {}): GameConfig {
  const playerCount = overrides.playerCount ?? 6;
  return {
    playerCount,
    players: Array.from({ length: playerCount }, (_, idx) => ({
      id: `p_${idx + 1}`,
      name: `Người chơi ${idx + 1}`,
      seatIndex: idx,
    })),
    playStyle: 'classic',
    experience: 'beginner',
    enabledExpansions: [
      'base_villager',
      'base_werewolf',
      'base_switching',
      'base_third_party',
    ],
    turnDurationSeconds: 15,
    discussionDurationSeconds: 180,
    revealRoleOnDeath: true,
    narrationStyle: 'horror',
    enableAudio: false,
    enableTTS: false,
    wolfTieBreaker: 'random',
    firstNightRule: 'standard',
    sequentialWolfProposal: false,
    allowWolfSkip: true,
    dayVotingMode: 'quick',
    strictBlindTimer: true,
    reducedMotion: false,
    seed: 20261212,
    ...overrides,
  };
}

describe('Role Database & 92-card Inventory Integrity', () => {
  it('catalogs all 64 roles across 9 groups with 32 MVP-supported roles', () => {
    expect(ALL_ROLES).toHaveLength(64);
    expect(SUPPORTED_ROLES).toHaveLength(32);

    const uniqueIds = new Set(ALL_ROLES.map((r) => r.id));
    expect(uniqueIds.size).toBe(64);
  });

  it('keeps unverified expansion roles at balanceScore = null and verified scores accurate', () => {
    expect(getRoleById('seer')?.balanceScore).toBe(7);
    expect(getRoleById('werewolf')?.balanceScore).toBe(-6);
    expect(getRoleById('big_bad_wolf')?.balanceScore).toBe(-9);
    expect(getRoleById('mentalist')?.balanceScore).toBe(6);

    const nullScoreRoles = ALL_ROLES.filter((r) => r.balanceScore === null);
    expect(nullScoreRoles).toHaveLength(25);
  });

  it('defaults physical card inventory baseline to 92 cards', () => {
    expect(countDeckCards(DEFAULT_CARD_INVENTORY)).toBe(92);
  });
});

describe('Deck Validator & Balance Scorer', () => {
  it('rejects missing dependencies like Apprentice Seer without Seer or single Mason', () => {
    const missingSeer: DeckAllocation = {
      werewolf: 1,
      apprentice_seer: 1,
      villager: 4,
    };
    const res1 = validateDeck(missingSeer, 6, DEFAULT_CARD_INVENTORY);
    expect(res1.valid).toBe(false);
    expect(res1.errors.some((e) => e.code === 'MISSING_DEPENDENCY')).toBe(true);

    const singleMason: DeckAllocation = {
      werewolf: 1,
      seer: 1,
      mason: 1,
      villager: 3,
    };
    const res2 = validateDeck(singleMason, 6, DEFAULT_CARD_INVENTORY);
    expect(res2.valid).toBe(false);
    expect(res2.errors.some((e) => e.code === 'MASON_NEEDS_PAIR')).toBe(true);
  });

  it('rejects decks without attacking werewolves or exceeding physical card inventory', () => {
    const onlyMinion: DeckAllocation = {
      minion: 1,
      seer: 1,
      villager: 4,
    };
    const res1 = validateDeck(onlyMinion, 6, DEFAULT_CARD_INVENTORY);
    expect(res1.valid).toBe(false);
    expect(res1.errors.some((e) => e.code === 'NO_WOLF_ATTACKER')).toBe(true);

    const tooManySeers: DeckAllocation = {
      werewolf: 1,
      seer: 3,
      villager: 2,
    };
    const res2 = validateDeck(tooManySeers, 6, DEFAULT_CARD_INVENTORY);
    expect(res2.valid).toBe(false);
    expect(res2.errors.some((e) => e.code === 'EXCEEDS_INVENTORY')).toBe(true);
  });

  it('computes exact B = sum(q_i * s_i) raw balance score for Section 6.4 example', () => {
    const alloc: DeckAllocation = {
      werewolf: 1, // -6
      seer: 1, // +7
      hunter: 1, // +3
      villager: 3, // +3
    };
    const score = scoreDeck(alloc, makeTestConfig());
    expect(score.rawBalanceScore).toBe(7);
  });
});

describe('Deck Recommendation Generator (CSP + Backtracking)', () => {
  it('generates 3-5 valid balanced recommendations for 6 players across all playstyles', () => {
    for (const playStyle of ['classic', 'tactical', 'chaos'] as const) {
      const cfg = makeTestConfig({ playerCount: 6, playStyle, experience: 'advanced' });
      const recs = generateDeckRecommendations(
        { config: cfg, inventory: DEFAULT_CARD_INVENTORY },
        new SeededRandom(42),
      );
      expect(recs.length).toBeGreaterThanOrEqual(3);
      expect(recs.length).toBeLessThanOrEqual(5);
      for (const rec of recs) {
        const validation = validateDeck(rec.allocation, 6, DEFAULT_CARD_INVENTORY);
        expect(validation.valid).toBe(true);
      }
    }
  });

  it('respects locked mandatory roles in Semi-Auto mode (e.g., Seer + Hunter)', () => {
    const cfg = makeTestConfig({ playerCount: 6, playStyle: 'tactical', experience: 'intermediate' });
    const recs = generateDeckRecommendations(
      {
        config: cfg,
        inventory: DEFAULT_CARD_INVENTORY,
        lockedRoles: { seer: 1, hunter: 1 },
      },
      new SeededRandom(99),
    );
    expect(recs.length).toBeGreaterThanOrEqual(3);
    for (const rec of recs) {
      expect(rec.allocation['seer']).toBeGreaterThanOrEqual(1);
      expect(rec.allocation['hunter']).toBeGreaterThanOrEqual(1);
      expect(validateDeck(rec.allocation, 6, DEFAULT_CARD_INVENTORY).valid).toBe(true);
    }
  });

  it('supports player counts from 5 to 15', () => {
    for (const count of [5, 6, 8, 10, 12, 15]) {
      const cfg = makeTestConfig({ playerCount: count, experience: 'intermediate' });
      const recs = generateDeckRecommendations(
        { config: cfg, inventory: DEFAULT_CARD_INVENTORY },
        new SeededRandom(count * 17),
      );
      expect(recs.length).toBeGreaterThanOrEqual(1);
      expect(validateDeck(recs[0]!.allocation, count, DEFAULT_CARD_INVENTORY).valid).toBe(true);
    }
  });
});
