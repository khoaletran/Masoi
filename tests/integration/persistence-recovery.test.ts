import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import {
  assignRolesDirectlyForEngine,
  continueFromDawn,
  createInitialGameState,
  startDayVoting,
  startNightPhase,
  submitBlindTurnAction,
  submitQuickDayLynchAndResolve,
  advanceBlindTurn,
} from '@/domain/game';
import type { DeckAllocation, GameConfig } from '@/domain/types';
import { WolfHostDB } from '@/infrastructure/database/db';
import { GameRepository } from '@/infrastructure/persistence/gameRepository';

function makeTestMatch(): { config: GameConfig; deck: DeckAllocation } {
  return {
    config: {
      playerCount: 5,
      players: Array.from({ length: 5 }, (_, i) => ({
        id: `p${i + 1}`,
        name: `Người chơi ${i + 1}`,
        seatIndex: i,
      })),
      playStyle: 'classic',
      experience: 'beginner',
      enabledExpansions: ['base_villager', 'base_werewolf'],
      turnDurationSeconds: 15,
      discussionDurationSeconds: 180,
      revealRoleOnDeath: true,
      narrationStyle: 'concise',
      enableAudio: false,
      enableTTS: false,
      wolfTieBreaker: 'random',
      firstNightRule: 'standard',
      sequentialWolfProposal: false,
      allowWolfSkip: true,
      dayVotingMode: 'quick',
      strictBlindTimer: true,
      reducedMotion: false,
      seed: 555,
    },
    deck: { werewolf: 1, seer: 1, bodyguard: 1, villager: 2 },
  };
}

describe('IndexedDB Persistence & Neutral Recovery Curtain', () => {
  it('restores active mid-night snapshot accurately and forces Recovery Curtain', async () => {
    const testDb = new WolfHostDB(`wolfhost_test_${Date.now()}_1`);
    const repo = new GameRepository(testDb);

    const { config, deck } = makeTestMatch();
    let state = assignRolesDirectlyForEngine(
      createInitialGameState('persist_1', config, deck, 1000),
      { p1: 'werewolf', p2: 'seer', p3: 'bodyguard', p4: 'villager', p5: 'villager' },
      1001,
    );
    state = startNightPhase(state, 1002);
    const firstTurnPlayer = state.nightRoundState!.turnOrder[0]!;
    state = submitBlindTurnAction(
      state,
      { playerId: firstTurnPlayer, targetIds: ['p4'] },
      1003,
    ).state;
    state = advanceBlindTurn(state, 1004);

    await repo.saveSnapshot(state);

    const restored = await repo.loadActiveSnapshot();
    expect(restored).not.toBeNull();
    expect(restored!.sessionId).toBe('persist_1');
    expect(restored!.nightNumber).toBe(1);
    expect(restored!.nightRoundState?.currentTurnIndex).toBe(1);
    expect(restored!.requiresRecoveryCurtain).toBe(true);

    await testDb.delete();
  });

  it('tracks completed match statistics accurately and defaults to 0 before matches finish', async () => {
    const testDb = new WolfHostDB(`wolfhost_test_${Date.now()}_2`);
    const repo = new GameRepository(testDb);

    const emptyStats = await repo.getStatisticsSummary();
    expect(emptyStats.totalGames).toBe(0);

    const { config, deck } = makeTestMatch();
    let state = assignRolesDirectlyForEngine(
      createInitialGameState('persist_2', config, deck, 1000),
      { p1: 'werewolf', p2: 'seer', p3: 'bodyguard', p4: 'villager', p5: 'villager' },
      1001,
    );
    state = startNightPhase(state, 1002);
    while (state.phase === 'NIGHT_BLIND_TURN' && state.nightRoundState) {
      const pid = state.nightRoundState.turnOrder[state.nightRoundState.currentTurnIndex]!;
      state = submitBlindTurnAction(
        state,
        { playerId: pid, targetIds: [pid === 'p1' ? 'p4' : 'p1'] },
        1005,
      ).state;
      state = advanceBlindTurn(state, 1006);
    }
    state = continueFromDawn(state, 1010);
    state = startDayVoting(state, 1020);
    state = submitQuickDayLynchAndResolve(state, 'p1', 1030);
    expect(state.phase).toBe('GAME_OVER');

    await repo.saveSnapshot(state);

    const stats = await repo.getStatisticsSummary();
    expect(stats.totalGames).toBe(1);
    expect(stats.villagerWins).toBe(1);
    expect(stats.werewolfWins).toBe(0);

    await testDb.delete();
  });
});
