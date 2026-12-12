import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CARD_INVENTORY } from '@/data/roles';
import { generateDeckRecommendations } from '@/domain/balance';
import { buildBlindTurnPrompt } from '@/domain/blind-turn';
import {
  advanceBlindTurn,
  assertGameInvariants,
  assignRolesDirectlyForEngine,
  continueFromDawn,
  createInitialGameState,
  startDayVoting,
  startNightPhase,
  submitBlindTurnAction,
  submitDeathReaction,
  submitQuickDayLynchAndResolve,
} from '@/domain/game';
import { SeededRandom } from '@/domain/prng/seededRandom';
import type { GameConfig } from '@/domain/types';

describe('Property-Based Game Engine Invariants (fast-check)', () => {
  it('maintains all engine invariants across randomized 5-15 player full matches', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 5, max: 15 }),
        fc.integer({ min: 1, max: 100000 }),
        fc.constantFrom<'classic' | 'tactical' | 'chaos'>('classic', 'tactical', 'chaos'),
        (playerCount, seed, playStyle) => {
          const rng = new SeededRandom(seed);
          const config: GameConfig = {
            playerCount,
            players: Array.from({ length: playerCount }, (_, idx) => ({
              id: `p_${idx + 1}`,
              name: `P${idx + 1}`,
              seatIndex: idx,
            })),
            playStyle,
            experience: 'advanced',
            enabledExpansions: [
              'base_villager',
              'base_werewolf',
              'base_switching',
              'base_third_party',
            ],
            turnDurationSeconds: 15,
            discussionDurationSeconds: 180,
            revealRoleOnDeath: seed % 2 === 0,
            narrationStyle: 'concise',
            enableAudio: false,
            enableTTS: false,
            wolfTieBreaker: seed % 3 === 0 ? 'no_kill' : 'random',
            firstNightRule: 'standard',
            sequentialWolfProposal: false,
            allowWolfSkip: true,
            dayVotingMode: 'quick',
            strictBlindTimer: true,
            reducedMotion: false,
            seed,
          };

          const recs = generateDeckRecommendations(
            { config, inventory: DEFAULT_CARD_INVENTORY },
            rng,
          );
          expect(recs.length).toBeGreaterThanOrEqual(1);
          const deck = recs[0]!.allocation;

          // Expand deck to shuffled role list
          const rolePool: string[] = [];
          for (const [id, qty] of Object.entries(deck)) {
            for (let i = 0; i < qty; i++) rolePool.push(id);
          }
          const shuffledRoles = rng.shuffle(rolePool);
          const assignments: Record<string, string> = {};
          config.players.forEach((p, i) => {
            assignments[p.id] = shuffledRoles[i]!;
          });

          let state = assignRolesDirectlyForEngine(
            createInitialGameState(`fc_${seed}`, config, deck, 1000),
            assignments,
            1001,
          );
          assertGameInvariants(state);

          // Simulate up to 20 day/night cycles until termination
          let safetyLoops = 0;
          while (state.phase !== 'GAME_OVER' && safetyLoops < 20) {
            safetyLoops++;
            if (state.phase === 'NIGHT_INTRO') {
              state = startNightPhase(state, 2000 + safetyLoops * 10);
              assertGameInvariants(state);
            }
            while (state.phase === 'NIGHT_BLIND_TURN' && state.nightRoundState) {
              const pid =
                state.nightRoundState.turnOrder[state.nightRoundState.currentTurnIndex]!;
              const prompt = buildBlindTurnPrompt(
                state,
                pid,
                state.nightRoundState.roundType,
              );
              let targets: string[] = [];
              let healVictimId: string | null = null;
              let poisonTargetId: string | null = null;

              if (prompt.selectionMode === 'witch_dual') {
                if (prompt.witchHealRemaining > 0 && state.pendingWolfVictims[0]) {
                  healVictimId = state.pendingWolfVictims[0];
                }
                if (prompt.witchPoisonRemaining > 0 && prompt.options.length > 0) {
                  poisonTargetId = rng.pick(prompt.options)?.id ?? null;
                }
              } else if (prompt.selectionMode === 'double' && prompt.options.length >= 2) {
                const shuffledOpts = rng.shuffle(prompt.options);
                targets = [shuffledOpts[0]!.id, shuffledOpts[1]!.id];
              } else if (prompt.selectionMode === 'confirm_only' && prompt.options[0]) {
                targets = [prompt.options[0].id];
              } else if (prompt.options.length > 0) {
                targets = [rng.pick(prompt.options)!.id];
              }

              state = submitBlindTurnAction(state, {
                playerId: pid,
                targetIds: targets,
                healVictimId,
                poisonTargetId,
              }).state;
              assertGameInvariants(state);
              state = advanceBlindTurn(state);
              assertGameInvariants(state);
            }

            if (state.phase === 'DAWN_REVEAL') {
              state = continueFromDawn(state);
              assertGameInvariants(state);
            }
            while (state.phase === 'DEATH_REACTION') {
              const react = state.pendingDeathReactions[state.currentReactionIndex]!;
              const aliveTarget = rng.pick(state.players.filter((p) => p.alive && p.id !== react.playerId));
              state = submitDeathReaction(state, react.playerId, aliveTarget?.id ?? null);
              assertGameInvariants(state);
            }
            if (state.phase === 'DAY_DISCUSSION') {
              state = startDayVoting(state);
              assertGameInvariants(state);
            }
            while (state.phase === 'DAY_VOTING') {
              const alive = state.players.filter(
                (p) => p.alive && p.banishedForDay !== state.dayNumber,
              );
              const pick = rng.pick(alive);
              state = submitQuickDayLynchAndResolve(state, pick?.id ?? null);
              assertGameInvariants(state);
              while (state.phase === 'DEATH_REACTION') {
                const react = state.pendingDeathReactions[state.currentReactionIndex]!;
                const aliveTarget = rng.pick(state.players.filter((p) => p.alive && p.id !== react.playerId));
                state = submitDeathReaction(state, react.playerId, aliveTarget?.id ?? null);
                assertGameInvariants(state);
              }
            }
          }
        },
      ),
      { numRuns: 50 },
    );
  });
});
