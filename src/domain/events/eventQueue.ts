import { getRoleById } from '@/data/roles';
import type {
  DeathCause,
  GameEvent,
  GameState,
  PendingDeathReaction,
  PlayerRuntimeState,
} from '@/domain/types';

export interface DeathQueueEntry {
  playerId: string;
  cause: DeathCause;
}

function applyInheritedRole(
  inheritor: PlayerRuntimeState,
  templateRoleId: string,
): { fromRoleId: string; fromFaction: PlayerRuntimeState['actualFaction'] } {
  const fromRoleId = inheritor.currentRoleId;
  const fromFaction = inheritor.actualFaction;
  const roleDef = getRoleById(templateRoleId);
  if (!roleDef) {
    return { fromRoleId, fromFaction };
  }

  inheritor.currentRoleId = roleDef.id;
  inheritor.actualFaction = roleDef.faction;
  inheritor.seerPerceivedAsWolf = roleDef.seerPerceivedAsWolf;
  inheritor.recognitionGroup = roleDef.recognitionGroup;
  inheritor.canParticipateInWolfAttack = roleDef.canParticipateInWolfAttack;
  inheritor.winConditions = roleDef.winConditions.map((w) => w.type);
  inheritor.abilityUses = {};
  return { fromRoleId, fromFaction };
}

export function processDeathQueue(
  state: GameState,
  initialDeaths: readonly DeathQueueEntry[],
  nightOrDayLabel: string,
  timestamp: number,
): { newlyDeadIds: string[]; reactionsAdded: PendingDeathReaction[] } {
  const queue: DeathQueueEntry[] = [...initialDeaths];
  const processedPlayerIds = new Set<string>();
  const newlyDeadIds: string[] = [];
  const reactionsAdded: PendingDeathReaction[] = [];

  while (queue.length > 0) {
    const entry = queue.shift()!;
    if (processedPlayerIds.has(entry.playerId)) {
      continue;
    }

    const victim = state.players.find((p) => p.id === entry.playerId);
    if (!victim || !victim.alive) {
      continue;
    }

    processedPlayerIds.add(victim.id);
    victim.alive = false;
    victim.diedAt = nightOrDayLabel;
    victim.deathCause = entry.cause;
    newlyDeadIds.push(victim.id);

    const revealedRoleId = state.config.revealRoleOnDeath ? victim.currentRoleId : null;
    const revealedFaction = state.config.revealRoleOnDeath ? victim.actualFaction : null;

    const deathEvent: GameEvent = {
      id: `die_${nightOrDayLabel}_${victim.id}_${state.eventLog.length}`,
      nightOrDay: nightOrDayLabel,
      type: 'PLAYER_DIED',
      playerId: victim.id,
      cause: entry.cause,
      revealedRoleId,
      revealedFaction,
      timestamp,
    };
    state.eventLog.push(deathEvent);

    // Cascade 1: Diseased eaten by Werewolves blocks next night's wolf attack
    if (victim.currentRoleId === 'diseased' && entry.cause === 'WEREWOLF_ATTACK') {
      state.wolfAttackBlockedUntilNight = Math.max(
        state.wolfAttackBlockedUntilNight,
        state.nightNumber + 1,
      );
    }

    // Cascade 2: Wolf Cub death enrages wolves for 2 kills next night
    if (victim.currentRoleId === 'wolf_cub') {
      state.wolfKillSlotsNextNight = 2;
    }

    // Cascade 3: Cupid Lovers die together from heartbreak
    if (victim.loverPartnerId) {
      const partner = state.players.find((p) => p.id === victim.loverPartnerId);
      if (partner && partner.alive && !processedPlayerIds.has(partner.id)) {
        queue.push({ playerId: partner.id, cause: 'LOVER_HEARTBREAK' });
      }
    }

    // Cascade 4: Apprentice Seer inherits Seer role when Seer dies
    if (victim.currentRoleId === 'seer') {
      const apprentice = state.players.find(
        (p) => p.alive && p.currentRoleId === 'apprentice_seer',
      );
      if (apprentice) {
        const { fromRoleId } = applyInheritedRole(apprentice, 'seer');
        state.eventLog.push({
          id: `role_${nightOrDayLabel}_${apprentice.id}_${state.eventLog.length}`,
          nightOrDay: nightOrDayLabel,
          type: 'ROLE_CHANGED',
          playerId: apprentice.id,
          fromRoleId,
          toRoleId: 'seer',
          timestamp,
        });
      }
    }

    // Cascade 5: Doppelganger inherits target's current role & faction when target dies
    for (const doppel of state.players) {
      if (
        doppel.alive &&
        doppel.currentRoleId === 'doppelganger' &&
        doppel.doppelgangerTargetId === victim.id
      ) {
        const inheritId = victim.currentRoleId;
        const { fromRoleId, fromFaction } = applyInheritedRole(doppel, inheritId);
        state.eventLog.push({
          id: `role_${nightOrDayLabel}_${doppel.id}_${state.eventLog.length}`,
          nightOrDay: nightOrDayLabel,
          type: 'ROLE_CHANGED',
          playerId: doppel.id,
          fromRoleId,
          toRoleId: doppel.currentRoleId,
          timestamp,
        });
        if (fromFaction !== doppel.actualFaction) {
          state.eventLog.push({
            id: `fac_${nightOrDayLabel}_${doppel.id}_${state.eventLog.length}`,
            nightOrDay: nightOrDayLabel,
            type: 'FACTION_CHANGED',
            playerId: doppel.id,
            fromFaction,
            toFaction: doppel.actualFaction,
            timestamp,
          });
        }
      }
    }

    // Cascade 6: Hunter death trigger (exclude Mason rule-violation instant penalty)
    if (victim.currentRoleId === 'hunter' && entry.cause !== 'MASON_VIOLATION') {
      reactionsAdded.push({
        id: `react_${nightOrDayLabel}_${victim.id}_${state.pendingDeathReactions.length}`,
        playerId: victim.id,
        isActualHunter: true,
        cause: entry.cause,
        completed: false,
      });
    }
  }

  // If Hunter(s) died and role reveal is OFF, add blind decoy reactions for other newly dead players
  const hasActualHunterReaction = reactionsAdded.some((r) => r.isActualHunter);
  if (hasActualHunterReaction) {
    if (!state.config.revealRoleOnDeath) {
      for (const deadId of newlyDeadIds) {
        const alreadyAdded = reactionsAdded.some((r) => r.playerId === deadId);
        if (!alreadyAdded) {
          const deadPlayer = state.players.find((p) => p.id === deadId);
          if (deadPlayer) {
            reactionsAdded.push({
              id: `react_${nightOrDayLabel}_${deadId}_decoy_${state.pendingDeathReactions.length}`,
              playerId: deadId,
              isActualHunter: false,
              cause: deadPlayer.deathCause ?? 'WEREWOLF_ATTACK',
              completed: false,
            });
          }
        }
      }
    }
    state.pendingDeathReactions.push(...reactionsAdded);
  }

  return { newlyDeadIds, reactionsAdded };
}
