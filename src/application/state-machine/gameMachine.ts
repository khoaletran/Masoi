import { assign, createActor, setup } from 'xstate';
import {
  advanceBlindTurn,
  continueFromDawn,
  registerPlayerSecretRole,
  startDayVoting,
  startNightPhase,
  submitAccurateDayVotesAndResolve,
  submitBlindTurnAction,
  submitDeathReaction,
  submitQuickDayLynchAndResolve,
  verifyAndFinalizeRegistration,
  type SubmitBlindActionInput,
} from '@/domain/game';
import type { GameState } from '@/domain/types';

export type BlindTurnSubStep = 'HANDOFF' | 'ACTION' | 'RESULT';

export interface GameMachineContext {
  game: GameState;
  blindSubStep: BlindTurnSubStep;
  reactionSubStep: 'HANDOFF' | 'ACTION';
}

export type GameMachineEvent =
  | { type: 'HYDRATE'; game: GameState }
  | { type: 'ACKNOWLEDGE_RECOVERY' }
  | { type: 'REGISTER_ROLE'; playerId: string; roleId: string }
  | { type: 'VERIFY_REGISTRATION' }
  | { type: 'START_NIGHT' }
  | { type: 'REVEAL_BLIND_TURN' }
  | { type: 'SUBMIT_BLIND_ACTION'; input: SubmitBlindActionInput }
  | { type: 'FINISH_BLIND_TURN' }
  | { type: 'CONTINUE_FROM_DAWN' }
  | { type: 'REVEAL_REACTION_TURN' }
  | { type: 'SUBMIT_REACTION'; playerId: string; targetId: string | null }
  | { type: 'START_DAY_VOTING' }
  | { type: 'RESOLVE_QUICK_LYNCH'; targetId: string | null }
  | { type: 'RESOLVE_ACCURATE_VOTES'; ballots: Record<string, string | null> };

function mapPhaseToMachineState(game: GameState): string {
  if (game.requiresRecoveryCurtain && game.phase !== 'GAME_OVER') {
    return 'recoveryCurtain';
  }
  switch (game.phase) {
    case 'ROLE_REGISTRATION':
      return 'roleRegistration';
    case 'NIGHT_INTRO':
      return 'nightIntro';
    case 'NIGHT_BLIND_TURN':
      return 'nightBlindTurn';
    case 'DAWN_REVEAL':
      return 'dawnReveal';
    case 'DEATH_REACTION':
      return 'deathReaction';
    case 'DAY_DISCUSSION':
      return 'dayDiscussion';
    case 'DAY_VOTING':
      return 'dayVoting';
    case 'GAME_OVER':
      return 'gameOver';
    default:
      return 'roleRegistration';
  }
}

export const gameMachine = setup({
  types: {
    context: {} as GameMachineContext,
    events: {} as GameMachineEvent,
    input: {} as GameMachineContext,
  },
}).createMachine({
  id: 'wolfhostGame',
  initial: 'roleRegistration',
  context: ({ input }) => input,
  on: {
    HYDRATE: {
      actions: assign(({ event }) => ({
        game: event.game,
        blindSubStep: 'HANDOFF' as const,
        reactionSubStep: 'HANDOFF' as const,
      })),
      target: '.router',
    },
  },
  states: {
    router: {
      always: [
        { guard: ({ context }) => mapPhaseToMachineState(context.game) === 'recoveryCurtain', target: 'recoveryCurtain' },
        { guard: ({ context }) => mapPhaseToMachineState(context.game) === 'roleRegistration', target: 'roleRegistration' },
        { guard: ({ context }) => mapPhaseToMachineState(context.game) === 'nightIntro', target: 'nightIntro' },
        { guard: ({ context }) => mapPhaseToMachineState(context.game) === 'nightBlindTurn', target: 'nightBlindTurn' },
        { guard: ({ context }) => mapPhaseToMachineState(context.game) === 'dawnReveal', target: 'dawnReveal' },
        { guard: ({ context }) => mapPhaseToMachineState(context.game) === 'deathReaction', target: 'deathReaction' },
        { guard: ({ context }) => mapPhaseToMachineState(context.game) === 'dayDiscussion', target: 'dayDiscussion' },
        { guard: ({ context }) => mapPhaseToMachineState(context.game) === 'dayVoting', target: 'dayVoting' },
        { target: 'gameOver' },
      ],
    },
    recoveryCurtain: {
      on: {
        ACKNOWLEDGE_RECOVERY: {
          actions: assign(({ context }) => ({
            game: { ...context.game, requiresRecoveryCurtain: false },
            blindSubStep: 'HANDOFF' as const,
            reactionSubStep: 'HANDOFF' as const,
          })),
          target: 'router',
        },
      },
    },
    roleRegistration: {
      on: {
        REGISTER_ROLE: {
          actions: assign(({ context, event }) => ({
            game: registerPlayerSecretRole(context.game, event.playerId, event.roleId),
          })),
        },
        VERIFY_REGISTRATION: {
          actions: assign(({ context }) => {
            const res = verifyAndFinalizeRegistration(context.game);
            return { game: res.state };
          }),
          target: 'router',
        },
      },
    },
    nightIntro: {
      on: {
        START_NIGHT: {
          actions: assign(({ context }) => ({
            game: startNightPhase(context.game),
            blindSubStep: 'HANDOFF' as const,
          })),
          target: 'router',
        },
      },
    },
    nightBlindTurn: {
      on: {
        REVEAL_BLIND_TURN: {
          actions: assign(() => ({ blindSubStep: 'ACTION' as const })),
        },
        SUBMIT_BLIND_ACTION: {
          actions: assign(({ context, event }) => {
            const { state } = submitBlindTurnAction(context.game, event.input);
            return {
              game: state,
              blindSubStep: 'RESULT' as const,
            };
          }),
        },
        FINISH_BLIND_TURN: {
          actions: assign(({ context }) => ({
            game: advanceBlindTurn(context.game),
            blindSubStep: 'HANDOFF' as const,
          })),
          target: 'router',
        },
      },
    },
    dawnReveal: {
      on: {
        CONTINUE_FROM_DAWN: {
          actions: assign(({ context }) => ({
            game: continueFromDawn(context.game),
            reactionSubStep: 'HANDOFF' as const,
          })),
          target: 'router',
        },
      },
    },
    deathReaction: {
      on: {
        REVEAL_REACTION_TURN: {
          actions: assign(() => ({ reactionSubStep: 'ACTION' as const })),
        },
        SUBMIT_REACTION: {
          actions: assign(({ context, event }) => ({
            game: submitDeathReaction(context.game, event.playerId, event.targetId),
            reactionSubStep: 'HANDOFF' as const,
          })),
          target: 'router',
        },
      },
    },
    dayDiscussion: {
      on: {
        START_DAY_VOTING: {
          actions: assign(({ context }) => ({
            game: startDayVoting(context.game),
          })),
          target: 'router',
        },
      },
    },
    dayVoting: {
      on: {
        RESOLVE_QUICK_LYNCH: {
          actions: assign(({ context, event }) => ({
            game: submitQuickDayLynchAndResolve(context.game, event.targetId),
            reactionSubStep: 'HANDOFF' as const,
          })),
          target: 'router',
        },
        RESOLVE_ACCURATE_VOTES: {
          actions: assign(({ context, event }) => ({
            game: submitAccurateDayVotesAndResolve(context.game, event.ballots),
            reactionSubStep: 'HANDOFF' as const,
          })),
          target: 'router',
        },
      },
    },
    gameOver: {
      type: 'final',
    },
  },
});

export function createGameActor(game: GameState) {
  const actor = createActor(gameMachine, {
    input: {
      game,
      blindSubStep: 'HANDOFF',
      reactionSubStep: 'HANDOFF',
    },
  });
  actor.start();
  actor.send({ type: 'HYDRATE', game });
  return actor;
}
