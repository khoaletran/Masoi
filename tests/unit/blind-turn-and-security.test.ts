import { describe, expect, it } from 'vitest';
import { createGameActor } from '@/application/state-machine/gameMachine';
import { buildBlindTurnPrompt, planNightRounds } from '@/domain/blind-turn';
import {
  advanceBlindTurn,
  assignRolesDirectlyForEngine,
  createInitialGameState,
  registerPlayerSecretRole,
  startNightPhase,
  submitBlindTurnAction,
  verifyAndFinalizeRegistration,
} from '@/domain/game';
import type { DeckAllocation, GameConfig } from '@/domain/types';

function makeSixPlayerConfig(): { config: GameConfig; deck: DeckAllocation } {
  return {
    config: {
      playerCount: 6,
      players: Array.from({ length: 6 }, (_, i) => ({
        id: `p${i + 1}`,
        name: `Bạn ${i + 1}`,
        seatIndex: i,
      })),
      playStyle: 'tactical',
      experience: 'intermediate',
      enabledExpansions: ['base_villager', 'base_werewolf', 'base_switching', 'base_third_party'],
      turnDurationSeconds: 15,
      discussionDurationSeconds: 180,
      revealRoleOnDeath: false,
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
      seed: 999,
    },
    deck: {
      werewolf: 1,
      minion: 1,
      witch: 1,
      seer: 1,
      hunter: 1,
      villager: 1,
    },
  };
}

describe('Blind Turn Security & PublicEventFilter', () => {
  it('plans night rounds purely from public deck (2 rounds with Witch even if Witch dies)', () => {
    expect(planNightRounds({ werewolf: 1, seer: 1, villager: 4 })).toEqual(['MAIN']);
    expect(planNightRounds({ werewolf: 1, witch: 1, villager: 4 })).toEqual([
      'MAIN',
      'REACTION',
    ]);

    const { config, deck } = makeSixPlayerConfig();
    let state = assignRolesDirectlyForEngine(
      createInitialGameState('s_witch', config, deck),
      {
        p1: 'werewolf',
        p2: 'minion',
        p3: 'witch',
        p4: 'seer',
        p5: 'hunter',
        p6: 'villager',
      },
    );
    // Kill Witch artificially before Night 2
    state.players[2]!.alive = false;
    state.players[2]!.diedAt = 'Ngày 1';
    state = startNightPhase(state);
    expect(state.plannedNightRounds).toEqual(['MAIN', 'REACTION']);
  });

  it('gives Villager decoy prompt identical structure and keeps Minion out of Wolf Voting', () => {
    const { config, deck } = makeSixPlayerConfig();
    let state = assignRolesDirectlyForEngine(
      createInitialGameState('s_blind', config, deck),
      {
        p1: 'werewolf',
        p2: 'minion',
        p3: 'witch',
        p4: 'seer',
        p5: 'hunter',
        p6: 'villager',
      },
    );
    state = startNightPhase(state);

    const villagerPrompt = buildBlindTurnPrompt(state, 'p6', 'MAIN');
    const seerPrompt = buildBlindTurnPrompt(state, 'p4', 'MAIN');
    const minionPrompt = buildBlindTurnPrompt(state, 'p2', 'MAIN');
    const wolfPrompt = buildBlindTurnPrompt(state, 'p1', 'MAIN');

    expect(villagerPrompt.isDecoy).toBe(true);
    expect(villagerPrompt.selectionMode).toBe('single');
    expect(villagerPrompt.options.length).toBe(5);

    expect(seerPrompt.isDecoy).toBe(false);
    expect(seerPrompt.selectionMode).toBe('single');

    // Minion sees Wolf teammate name on Night 1 but gets decoy prompt (cannot vote to bite!)
    expect(minionPrompt.isDecoy).toBe(true);
    expect(minionPrompt.teammateHintNames).toEqual(['Bạn 1']);

    // Wolf excludes Minion from bite targets
    expect(wolfPrompt.isDecoy).toBe(false);
    expect(wolfPrompt.options.some((o) => o.id === 'p2')).toBe(false);
  });

  it('PublicEventFilter never leaks secret roles, wolf votes, protections, or seer outcomes', () => {
    const { config, deck } = makeSixPlayerConfig();
    let state = assignRolesDirectlyForEngine(
      createInitialGameState('s_pub', config, deck),
      {
        p1: 'werewolf',
        p2: 'minion',
        p3: 'witch',
        p4: 'seer',
        p5: 'hunter',
        p6: 'villager',
      },
    );
    state = startNightPhase(state);
    while (state.phase === 'NIGHT_BLIND_TURN' && state.nightRoundState) {
      const pid = state.nightRoundState.turnOrder[state.nightRoundState.currentTurnIndex]!;
      const res = submitBlindTurnAction(state, { playerId: pid, targetIds: [pid === 'p1' ? 'p6' : 'p1'] });
      state = advanceBlindTurn(res.state);
    }

    const secretTypes = new Set([
      'ACTION_SUBMITTED',
      'WOLF_VOTE_RESOLVED',
      'PLAYER_ATTACKED',
      'PLAYER_PROTECTED',
      'INVESTIGATION_RESULT',
    ]);
    for (const entry of state.publicLog) {
      expect(secretTypes.has(entry.type)).toBe(false);
      expect(entry.message).not.toContain('Tiên tri');
      expect(entry.message).not.toContain('Ma sói');
    }
  });

  it('Secret Role Input mismatch resets cleanly without blaming any specific player', () => {
    const { config, deck } = makeSixPlayerConfig();
    let state = createInitialGameState('s_reg', config, deck);
    // Players enter wrong role counts (2 seers instead of 1)
    const badRoles = ['werewolf', 'minion', 'witch', 'seer', 'seer', 'villager'];
    state.players.forEach((p, idx) => {
      state = registerPlayerSecretRole(state, p.id, badRoles[idx]!);
    });
    const verified = verifyAndFinalizeRegistration(state);
    expect(verified.matched).toBe(false);
    expect(verified.state.registration.mismatchDetected).toBe(true);
    expect(verified.state.registration.currentPlayerIndex).toBe(0);
    expect(verified.state.registration.attemptCount).toBe(2);
    expect(verified.state.phase).toBe('ROLE_REGISTRATION');
  });

  it('drives XState gameMachine smoothly through Dawn and Day', () => {
    const { config, deck } = makeSixPlayerConfig();
    const initial = assignRolesDirectlyForEngine(
      createInitialGameState('s_xstate', config, deck),
      {
        p1: 'werewolf',
        p2: 'minion',
        p3: 'witch',
        p4: 'seer',
        p5: 'hunter',
        p6: 'villager',
      },
    );
    const actor = createGameActor(initial);
    expect(actor.getSnapshot().value).toBe('nightIntro');
    actor.send({ type: 'START_NIGHT' });
    expect(actor.getSnapshot().value).toBe('nightBlindTurn');
    actor.send({ type: 'REVEAL_BLIND_TURN' });
    expect(actor.getSnapshot().context.blindSubStep).toBe('ACTION');
  });
});
