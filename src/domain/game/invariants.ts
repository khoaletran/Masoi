import { getRoleById } from '@/data/roles';
import type { GameState } from '@/domain/types';

export function assertGameInvariants(state: GameState): void {
  const seenIds = new Set<string>();

  for (const player of state.players) {
    if (seenIds.has(player.id)) {
      throw new Error(`Invariant violation: duplicate player ID ${player.id}`);
    }
    seenIds.add(player.id);

    // 1. Living and dead status consistency
    if (player.alive && player.diedAt !== null) {
      throw new Error(`Invariant violation: player ${player.id} is alive but has diedAt=${player.diedAt}`);
    }
    if (!player.alive && player.diedAt === null) {
      throw new Error(`Invariant violation: dead player ${player.id} is missing diedAt`);
    }

    // 2. Ability usage never exceeds maxUses
    const roleDef = getRoleById(player.currentRoleId);
    if (roleDef) {
      for (const ability of roleDef.abilities) {
        if (ability.maxUses !== null) {
          const used = player.abilityUses[ability.id] ?? 0;
          if (used > ability.maxUses) {
            throw new Error(
              `Invariant violation: player ${player.id} used ${ability.id} ${used} times > maxUses ${ability.maxUses}`,
            );
          }
        }
      }
    }
  }

  // 3. No dead player inside active blind turn order
  if (state.nightRoundState) {
    for (const pid of state.nightRoundState.turnOrder) {
      const p = state.players.find((pl) => pl.id === pid);
      if (!p || !p.alive) {
        throw new Error(`Invariant violation: dead/missing player ${pid} scheduled in blind turn`);
      }
    }

    // 4. Wolf votes only come from living players with canParticipateInWolfAttack
    for (const action of Object.values(state.nightRoundState.actions)) {
      if (action.kind === 'WOLF_VOTE') {
        const actor = state.players.find((p) => p.id === action.playerId);
        if (!actor || !actor.canParticipateInWolfAttack) {
          throw new Error(
            `Invariant violation: non-wolf attacker ${action.playerId} submitted WOLF_VOTE`,
          );
        }
      }
    }
  }

  // 5. Public log must never contain secret event types
  const forbiddenPublicTypes = new Set([
    'ACTION_SUBMITTED',
    'WOLF_VOTE_RESOLVED',
    'PLAYER_ATTACKED',
    'PLAYER_PROTECTED',
    'ROLE_CHANGED',
    'FACTION_CHANGED',
    'INVESTIGATION_RESULT',
  ]);
  for (const pub of state.publicLog) {
    if (forbiddenPublicTypes.has(pub.type)) {
      throw new Error(`Invariant violation: secret event ${pub.type} leaked into publicLog`);
    }
  }
}
