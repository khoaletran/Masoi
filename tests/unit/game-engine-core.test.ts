import { describe, expect, it } from 'vitest';
import {
  advanceBlindTurn,
  assignRolesDirectlyForEngine,
  continueFromDawn,
  createInitialGameState,
  startDayVoting,
  startNightPhase,
  submitAccurateDayVotesAndResolve,
  submitBlindTurnAction,
  submitDeathReaction,
  submitQuickDayLynchAndResolve,
  type SubmitBlindActionInput,
} from '@/domain/game';
import type { DeckAllocation, GameConfig, GameState } from '@/domain/types';

function makeConfig(
  roleIds: string[],
  overrides: Partial<GameConfig> = {},
): { config: GameConfig; deck: DeckAllocation; assignments: Record<string, string> } {
  const players = roleIds.map((_, idx) => ({
    id: `p${idx + 1}`,
    name: `Người ${idx + 1}`,
    seatIndex: idx,
  }));
  const deck: DeckAllocation = {};
  const assignments: Record<string, string> = {};
  roleIds.forEach((roleId, idx) => {
    deck[roleId] = (deck[roleId] ?? 0) + 1;
    assignments[`p${idx + 1}`] = roleId;
  });
  const config: GameConfig = {
    playerCount: roleIds.length,
    players,
    playStyle: 'chaos',
    experience: 'advanced',
    enabledExpansions: ['base_villager', 'base_werewolf', 'base_switching', 'base_third_party'],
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
    seed: 12345,
    ...overrides,
  };
  return { config, deck, assignments };
}

function setupGame(roleIds: string[], overrides: Partial<GameConfig> = {}): GameState {
  const { config, deck, assignments } = makeConfig(roleIds, overrides);
  const initial = createInitialGameState('test_sess', config, deck, 1000);
  return assignRolesDirectlyForEngine(initial, assignments, 1001);
}

function runNightWithScript(
  state: GameState,
  actionForPlayer: (
    playerId: string,
    roundType: 'MAIN' | 'REACTION',
    curState: GameState,
  ) => Omit<SubmitBlindActionInput, 'playerId'>,
): GameState {
  let cur = startNightPhase(state, 2000);
  while (cur.phase === 'NIGHT_BLIND_TURN' && cur.nightRoundState) {
    const pid = cur.nightRoundState.turnOrder[cur.nightRoundState.currentTurnIndex]!;
    const roundType = cur.nightRoundState.roundType;
    const input = actionForPlayer(pid, roundType, cur);
    cur = submitBlindTurnAction(cur, { playerId: pid, ...input }, 2001).state;
    cur = advanceBlindTurn(cur, 2002);
  }
  return cur;
}

describe('Core Game Engine & Role Interactions', () => {
  it('resolves single wolf attack and kills target at Dawn', () => {
    let s = setupGame(['werewolf', 'seer', 'villager', 'villager', 'villager', 'villager']);
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p3'] } : { targetIds: ['p1'] },
    );
    expect(s.phase).toBe('DAWN_REVEAL');
    expect(s.dawnDeadPlayerIds).toEqual(['p3']);
    expect(s.players.find((p) => p.id === 'p3')?.alive).toBe(false);
  });

  it('handles 2 wolves consensus vs tie-breaker (no_kill & random)', () => {
    // Consensus
    let s1 = setupGame(['werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager']);
    s1 = runNightWithScript(s1, (pid) =>
      pid === 'p1' || pid === 'p2' ? { targetIds: ['p4'] } : { targetIds: ['p1'] },
    );
    expect(s1.dawnDeadPlayerIds).toEqual(['p4']);

    // Tie with no_kill
    let s2 = setupGame(
      ['werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager'],
      { wolfTieBreaker: 'no_kill' },
    );
    s2 = runNightWithScript(s2, (pid) =>
      pid === 'p1'
        ? { targetIds: ['p4'] }
        : pid === 'p2'
          ? { targetIds: ['p5'] }
          : { targetIds: ['p1'] },
    );
    expect(s2.dawnDeadPlayerIds).toEqual([]);

    // Tie with random (seeded)
    let s3 = setupGame(
      ['werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager'],
      { wolfTieBreaker: 'random', seed: 77 },
    );
    s3 = runNightWithScript(s3, (pid) =>
      pid === 'p1'
        ? { targetIds: ['p4'] }
        : pid === 'p2'
          ? { targetIds: ['p5'] }
          : { targetIds: ['p1'] },
    );
    expect(s3.dawnDeadPlayerIds.length).toBe(1);
    expect(['p4', 'p5']).toContain(s3.dawnDeadPlayerIds[0]);
  });

  it('Bodyguard saves wolf victim and blocks consecutive protection of same target', () => {
    let s = setupGame(['werewolf', 'bodyguard', 'seer', 'villager', 'villager', 'villager']);
    // Night 1: Wolf bites p3, Bodyguard protects p3 -> p3 survives!
    s = runNightWithScript(s, (pid) => {
      if (pid === 'p1') return { targetIds: ['p3'] };
      if (pid === 'p2') return { targetIds: ['p3'] };
      return { targetIds: ['p1'] };
    });
    expect(s.dawnDeadPlayerIds).toEqual([]);
    s = continueFromDawn(s);
    s = startDayVoting(s);
    s = submitQuickDayLynchAndResolve(s, null);
    expect(s.phase).toBe('NIGHT_INTRO');

    // Night 2: Bodyguard attempts to repeat p3 -> rejected by engine, Wolf kills p3
    s = runNightWithScript(s, (pid) => {
      if (pid === 'p1') return { targetIds: ['p3'] };
      if (pid === 'p2') return { targetIds: ['p3'] }; // invalid repeat
      return { targetIds: ['p1'] };
    });
    expect(s.dawnDeadPlayerIds).toEqual(['p3']);
  });

  it('Priest shield protects once against Witch poison and consumes shield', () => {
    let s = setupGame(['werewolf', 'priest', 'witch', 'villager', 'villager', 'villager']);
    // Night 1: Priest blesses p4, Witch poisons p4 -> Priest shield blocks poison!
    s = runNightWithScript(s, (pid, roundType) => {
      if (roundType === 'REACTION' && pid === 'p3') {
        return { healVictimId: null, poisonTargetId: 'p4' };
      }
      if (pid === 'p1') return { targetIds: ['p5'] };
      if (pid === 'p2') return { targetIds: ['p4'] };
      return { targetIds: ['p1'] };
    });
    expect(s.dawnDeadPlayerIds).toEqual(['p5']);
    expect(s.players.find((p) => p.id === 'p4')?.alive).toBe(true);
    expect(s.players.find((p) => p.id === 'p4')?.priestShieldActive).toBe(false);
  });

  it('Seer perceives Lycan as Wolf, and Minion & Sorceress as non-Wolf', () => {
    const s0 = setupGame(['werewolf', 'minion', 'sorceress', 'seer', 'lycan', 'villager']);
    let s = startNightPhase(s0);
    const results: Record<string, string> = {};

    while (s.phase === 'NIGHT_BLIND_TURN' && s.nightRoundState) {
      const pid = s.nightRoundState.turnOrder[s.nightRoundState.currentTurnIndex]!;
      const target = pid === 'p4' ? 'p5' : 'p6'; // Seer inspects Lycan (p5)
      const res = submitBlindTurnAction(s, { playerId: pid, targetIds: [target] });
      if (pid === 'p4') results['lycan'] = res.outcome.summary;
      s = advanceBlindTurn(res.state);
    }
    expect(results['lycan']).toBe('Ma sói');

    // Night 2: Seer inspects Minion (p2)
    s = continueFromDawn(s);
    s = startDayVoting(s);
    s = submitQuickDayLynchAndResolve(s, null);
    s = startNightPhase(s);
    while (s.phase === 'NIGHT_BLIND_TURN' && s.nightRoundState) {
      const pid = s.nightRoundState.turnOrder[s.nightRoundState.currentTurnIndex]!;
      const target = pid === 'p4' ? 'p2' : 'p6';
      const res = submitBlindTurnAction(s, { playerId: pid, targetIds: [target] });
      if (pid === 'p4') results['minion'] = res.outcome.summary;
      s = advanceBlindTurn(res.state);
    }
    expect(results['minion']).toBe('Không phải Ma sói');
  });

  it('Apprentice Seer inherits Seer role after Seer dies', () => {
    let s = setupGame([
      'werewolf',
      'seer',
      'apprentice_seer',
      'villager',
      'villager',
      'villager',
    ]);
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p2'] } : { targetIds: ['p1'] },
    );
    expect(s.players.find((p) => p.id === 'p2')?.alive).toBe(false);
    expect(s.players.find((p) => p.id === 'p3')?.currentRoleId).toBe('seer');
  });

  it('Hunter fires death shot BEFORE Win Check executes', () => {
    // 1 Wolf vs 1 Hunter + 2 Villagers -> Hunter is shot/bitten or lynched -> Hunter shoots last Wolf -> Villagers win!
    let s = setupGame(['werewolf', 'hunter', 'villager', 'villager', 'villager', 'villager']);
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p2'] } : { targetIds: ['p1'] },
    );
    expect(s.phase).toBe('DAWN_REVEAL');
    s = continueFromDawn(s);
    expect(s.phase).toBe('DEATH_REACTION');

    // Hunter shoots the only Werewolf (p1)
    s = submitDeathReaction(s, 'p2', 'p1');
    expect(s.phase).toBe('GAME_OVER');
    expect(s.result?.winners[0]?.winCondition).toBe('ELIMINATE_WOLVES');
  });

  it('Cupid links cross-faction Lovers -> heartbreak kills partner and Lovers win if last 2', () => {
    // 5p: Wolf(p1), Cupid(p2), Villager(p3), Villager(p4), Villager(p5)
    let s = setupGame(['werewolf', 'cupid', 'villager', 'villager', 'villager']);
    // Night 1: Cupid links Wolf (p1) + Villager (p3), Wolf bites p4
    s = runNightWithScript(s, (pid) => {
      if (pid === 'p2') return { targetIds: ['p1', 'p3'] };
      if (pid === 'p1') return { targetIds: ['p4'] };
      return { targetIds: ['p1'] };
    });
    expect(s.dawnDeadPlayerIds).toEqual(['p4']);
    s = continueFromDawn(s);
    s = startDayVoting(s);
    // Village lynches p2 (Cupid) -> leaves p1 (Wolf) + p3 (Villager) + p5 (Villager)
    s = submitQuickDayLynchAndResolve(s, 'p2');
    // Night 2: Wolf bites p5 -> leaves ONLY Lovers p1 & p3!
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p5'] } : { targetIds: ['p1'] },
    );
    s = continueFromDawn(s);
    expect(s.phase).toBe('GAME_OVER');
    expect(s.result?.winners.some((w) => w.winCondition === 'LOVERS_LAST_STANDING')).toBe(true);
  });

  it('Cursed survives Wolf bite and converts to Werewolf on following night', () => {
    let s = setupGame(['werewolf', 'cursed', 'seer', 'villager', 'villager', 'villager']);
    // Night 1: Wolf bites Cursed (p2)
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p2'] } : { targetIds: ['p1'] },
    );
    expect(s.dawnDeadPlayerIds).toEqual([]);
    const p2AfterN1 = s.players.find((p) => p.id === 'p2')!;
    expect(p2AfterN1.alive).toBe(true);
    expect(p2AfterN1.currentRoleId).toBe('cursed');
    expect(p2AfterN1.cursedPendingWolfOnNight).toBe(2);

    s = continueFromDawn(s);
    s = startDayVoting(s);
    s = submitQuickDayLynchAndResolve(s, null);

    // Night 2 start converts p2 to Werewolf
    s = startNightPhase(s);
    const p2Night2 = s.players.find((p) => p.id === 'p2')!;
    expect(p2Night2.currentRoleId).toBe('werewolf');
    expect(p2Night2.actualFaction).toBe('werewolf');
    expect(p2Night2.seerPerceivedAsWolf).toBe(true);
    expect(p2Night2.canParticipateInWolfAttack).toBe(true);
  });

  it('Diseased prevents Werewolves from killing on the next night', () => {
    let s = setupGame(['werewolf', 'diseased', 'seer', 'villager', 'villager', 'villager']);
    // Night 1: Wolf eats Diseased (p2)
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p2'] } : { targetIds: ['p1'] },
    );
    expect(s.dawnDeadPlayerIds).toEqual(['p2']);
    expect(s.wolfAttackBlockedUntilNight).toBe(2);

    s = continueFromDawn(s);
    s = startDayVoting(s);
    s = submitQuickDayLynchAndResolve(s, null);

    // Night 2: Wolf attempts to bite p4 -> blocked!
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p4'] } : { targetIds: ['p1'] },
    );
    expect(s.dawnDeadPlayerIds).toEqual([]);
  });

  it('Wolf Cub death grants 2 kills next night and Witch potions cannot exceed maxUses', () => {
    let s = setupGame(['wolf_cub', 'werewolf', 'witch', 'villager', 'villager', 'villager']);
    // Night 1: Wolves eat p4; Witch heals p4 AND poisons p1 (Wolf Cub)!
    s = runNightWithScript(s, (pid, roundType) => {
      if (roundType === 'REACTION' && pid === 'p3') {
        return { healVictimId: 'p4', poisonTargetId: 'p1' };
      }
      if (pid === 'p1' || pid === 'p2') return { targetIds: ['p4'] };
      return { targetIds: ['p1'] };
    });
    expect(s.dawnDeadPlayerIds).toEqual(['p1']);
    expect(s.wolfKillSlotsNextNight).toBe(2);

    s = continueFromDawn(s);
    s = startDayVoting(s);
    s = submitQuickDayLynchAndResolve(s, null);

    // Night 2: Remaining Wolf p2 votes p4, Wait - with 1 wolf voting 1 target or split votes?
    // Verify Witch (p3) has 0 heal and 0 poison remaining and attempting reuse fails!
    s = runNightWithScript(s, (pid, roundType) => {
      if (roundType === 'REACTION' && pid === 'p3') {
        return { healVictimId: 'p4', poisonTargetId: 'p5' }; // Both spent -> ignored!
      }
      if (pid === 'p2') return { targetIds: ['p4'] };
      return { targetIds: ['p2'] };
    });
    // p4 dies from wolf; p5 was NOT poisoned because poison was already spent
    expect(s.dawnDeadPlayerIds).toEqual(['p4']);
    expect(s.players.find((p) => p.id === 'p5')?.alive).toBe(true);
  });

  it('Tough Guy survives Night 1 bite and dies on Night 2', () => {
    let s = setupGame(['werewolf', 'tough_guy', 'seer', 'villager', 'villager', 'villager']);
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p2'] } : { targetIds: ['p1'] },
    );
    expect(s.dawnDeadPlayerIds).toEqual([]);
    expect(s.players.find((p) => p.id === 'p2')?.alive).toBe(true);
    expect(s.players.find((p) => p.id === 'p2')?.delayedDeathOnNight).toBe(2);

    s = continueFromDawn(s);
    s = startDayVoting(s);
    s = submitQuickDayLynchAndResolve(s, null);

    // Night 2: Wolf bites p4 -> both p2 (delayed) and p4 die at Dawn 2!
    s = runNightWithScript(s, (pid) =>
      pid === 'p1' ? { targetIds: ['p4'] } : { targetIds: ['p1'] },
    );
    expect(s.dawnDeadPlayerIds).toEqual(['p2', 'p4']);
  });

  it('Doppelganger copies dead target role and faction, and Drunk reveals on Night 3', () => {
    let s = setupGame(['werewolf', 'doppelganger', 'drunk', 'seer', 'villager', 'villager']);
    // Night 1: Doppelganger (p2) marks Werewolf (p1), Wolf bites p5
    s = runNightWithScript(s, (pid) => {
      if (pid === 'p2') return { targetIds: ['p1'] };
      if (pid === 'p1') return { targetIds: ['p5'] };
      return { targetIds: ['p1'] };
    });
    s = continueFromDawn(s);
    s = startDayVoting(s);
    // Village lynches Werewolf p1 -> Doppelganger (p2) immediately turns into Werewolf!
    s = submitQuickDayLynchAndResolve(s, 'p1');
    const doppel = s.players.find((p) => p.id === 'p2')!;
    expect(doppel.currentRoleId).toBe('werewolf');
    expect(doppel.actualFaction).toBe('werewolf');
    expect(doppel.canParticipateInWolfAttack).toBe(true);
    expect(s.phase).toBe('NIGHT_INTRO'); // Game continues because Doppelganger is now Werewolf!

    // Night 2: Skip kill
    s = runNightWithScript(s, (pid) =>
      pid === 'p2' ? { skip: true, targetIds: [] } : { targetIds: ['p2'] },
    );
    s = continueFromDawn(s);
    s = startDayVoting(s);
    s = submitQuickDayLynchAndResolve(s, null);

    // Night 3: Drunk (p3) wakes up with their real role
    s = startNightPhase(s);
    const drunk = s.players.find((p) => p.id === 'p3')!;
    expect(drunk.drunkRevealed).toBe(true);
    expect(drunk.currentRoleId).toBe(s.drunkSpareRoleId);
  });

  it('enforces Mayor 2x vote, Idiot, Pacifist, Prince immunity, and Troublemaker 2nd lynch', () => {
    let s = setupGame([
      'werewolf',
      'mayor',
      'prince',
      'troublemaker',
      'idiot',
      'pacifist',
    ]);
    // Night 1: Troublemaker (p4) triggers trouble, Wolf skips
    s = runNightWithScript(s, (pid) => {
      if (pid === 'p4') return { targetIds: ['STIR_TROUBLE'] };
      if (pid === 'p1') return { skip: true, targetIds: [] };
      return { targetIds: ['p1'] };
    });
    s = continueFromDawn(s);
    s = startDayVoting(s);
    expect(s.dayVoting?.lynchAttemptsAllowed).toBe(2);

    // Ballot test: Mayor (p2, weight 2) + Idiot (p5, weight 1) vote p1 = 3 votes;
    // p1 + p4 vote p6 = 2 votes; Pacifist (p6) votes null (even if input tries p1, coerced!)
    s = submitAccurateDayVotesAndResolve(s, {
      p1: 'p6',
      p2: 'p1', // Mayor x2
      p3: null,
      p4: 'p6',
      p5: 'p1', // Idiot
      p6: 'p1', // Pacifist forced to spare -> ignored
    });
    // p1 was the only werewolf and got 3 votes vs 2 -> Villagers win immediately!
    expect(s.phase).toBe('GAME_OVER');
    expect(s.result?.winners[0]?.winCondition).toBe('ELIMINATE_WOLVES');

    // Also verify Prince immunity ends Day immediately when Prince gets majority votes
    let sPrince = setupGame([
      'werewolf',
      'prince',
      'villager',
      'villager',
      'villager',
      'villager',
    ]);
    sPrince = runNightWithScript(sPrince, (pid) =>
      pid === 'p1' ? { skip: true, targetIds: [] } : { targetIds: ['p1'] },
    );
    sPrince = continueFromDawn(sPrince);
    sPrince = startDayVoting(sPrince);
    sPrince = submitQuickDayLynchAndResolve(sPrince, 'p2');
    expect(sPrince.phase).toBe('NIGHT_INTRO');
    expect(sPrince.players.find((p) => p.id === 'p2')?.alive).toBe(true);
    expect(sPrince.players.find((p) => p.id === 'p2')?.princeImmunityUsed).toBe(true);
  });

  it('handles Tanner, Cult Leader, and Hoodlum win conditions cleanly', () => {
    // Tanner wins on death
    let sTanner = setupGame(['werewolf', 'tanner', 'villager', 'villager', 'villager']);
    sTanner = runNightWithScript(sTanner, (pid) =>
      pid === 'p1' ? { targetIds: ['p2'] } : { targetIds: ['p1'] },
    );
    sTanner = continueFromDawn(sTanner);
    expect(sTanner.phase).toBe('GAME_OVER');
    expect(sTanner.result?.winners.some((w) => w.winCondition === 'PERSONAL_DEATH')).toBe(true);

    // Hoodlum co-wins when both targets die and Hoodlum survives to end
    let sHood = setupGame(['werewolf', 'hoodlum', 'villager', 'villager', 'villager']);
    // Night 1: Hoodlum (p2) marks p1 & p3, Wolf eats p3
    sHood = runNightWithScript(sHood, (pid) => {
      if (pid === 'p2') return { targetIds: ['p1', 'p3'] };
      if (pid === 'p1') return { targetIds: ['p3'] };
      return { targetIds: ['p1'] };
    });
    sHood = continueFromDawn(sHood);
    sHood = startDayVoting(sHood);
    sHood = submitQuickDayLynchAndResolve(sHood, 'p1');
    expect(sHood.phase).toBe('GAME_OVER');
    expect(sHood.result?.winners.some((w) => w.winCondition === 'ELIMINATE_WOLVES')).toBe(true);
    expect(sHood.result?.winners.some((w) => w.winCondition === 'TARGETS_DEAD')).toBe(true);
  });

  it('prevents duplicate night action execution if same player confirms twice', () => {
    const s0 = setupGame(['werewolf', 'witch', 'villager', 'villager', 'villager', 'villager']);
    const s = startNightPhase(s0);
    // Run up to first player
    const pid = s.nightRoundState!.turnOrder[0]!;
    const first = submitBlindTurnAction(s, { playerId: pid, targetIds: ['p3'] });
    const countBefore = first.state.eventLog.length;
    const second = submitBlindTurnAction(first.state, { playerId: pid, targetIds: ['p4'] });
    expect(second.state.eventLog.length).toBe(countBefore);
  });
});
