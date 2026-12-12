import { SeededRandom } from '@/domain/prng/seededRandom';
import type { GameAction, GameConfig, PlayerRuntimeState } from '@/domain/types';

export interface WolfVoteResolution {
  targetIds: string[];
  wasTie: boolean;
  skipped: boolean;
  tally: Record<string, number>;
}

export function resolveWolfVotes(
  actions: readonly GameAction[],
  players: readonly PlayerRuntimeState[],
  config: Pick<GameConfig, 'wolfTieBreaker' | 'allowWolfSkip'>,
  rng: SeededRandom,
  killSlots: number = 1,
): WolfVoteResolution {
  const playerById = new Map(players.map((p) => [p.id, p]));
  const eligibleAttackers = new Set(
    players.filter((p) => p.alive && p.canParticipateInWolfAttack).map((p) => p.id),
  );

  const tally: Record<string, number> = {};
  let skipCount = 0;
  let totalTargetVotes = 0;

  for (const action of actions) {
    if (!eligibleAttackers.has(action.playerId)) continue;
    if (action.kind === 'WOLF_SKIP' || action.skip) {
      skipCount += 1;
      continue;
    }
    if (action.kind !== 'WOLF_VOTE') continue;

    for (const targetId of action.targetIds) {
      const target = playerById.get(targetId);
      if (!target || !target.alive) continue;
      // Wolves cannot target fellow wolf-pack teammates
      if (target.actualFaction === 'werewolf' && target.recognitionGroup === 'wolf_pack') {
        continue;
      }
      tally[targetId] = (tally[targetId] ?? 0) + 1;
      totalTargetVotes += 1;
    }
  }

  if (totalTargetVotes === 0 || (config.allowWolfSkip && skipCount > totalTargetVotes)) {
    return {
      targetIds: [],
      wasTie: false,
      skipped: true,
      tally,
    };
  }

  // Group candidates by descending vote count
  const sortedEntries = Object.entries(tally).sort(([, a], [, b]) => b - a);
  const selectedTargets: string[] = [];
  let wasTie = false;

  // Fill up to killSlots
  let cursor = 0;
  while (selectedTargets.length < killSlots && cursor < sortedEntries.length) {
    const currentScore = sortedEntries[cursor]![1];
    const tiedGroup: string[] = [];
    while (cursor < sortedEntries.length && sortedEntries[cursor]![1] === currentScore) {
      tiedGroup.push(sortedEntries[cursor]![0]);
      cursor += 1;
    }

    const slotsRemaining = killSlots - selectedTargets.length;
    if (tiedGroup.length <= slotsRemaining) {
      selectedTargets.push(...tiedGroup);
    } else {
      wasTie = true;
      if (config.wolfTieBreaker === 'no_kill') {
        // When configured as no_kill on tie, stop adding tied boundary targets
        break;
      }
      const shuffled = rng.shuffle(tiedGroup);
      selectedTargets.push(...shuffled.slice(0, slotsRemaining));
    }
  }

  return {
    targetIds: selectedTargets,
    wasTie,
    skipped: selectedTargets.length === 0 && wasTie && config.wolfTieBreaker === 'no_kill',
    tally,
  };
}
