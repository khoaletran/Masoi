import type { DeckAllocation, PlayerRuntimeState } from '@/domain/types';

export interface DayVoteResolution {
  lynchedPlayerId: string | null;
  princeRevealedId: string | null;
  endDayImmediately: boolean;
  isTie: boolean;
  tiedPlayerIds: string[];
  counts: Record<string, number>;
  notes: string[];
}

export function shouldForcePerPlayerDayVoting(
  publicDeck: DeckAllocation,
  players: readonly PlayerRuntimeState[],
): boolean {
  const hasDeckSpecial =
    (publicDeck['mayor'] ?? 0) > 0 ||
    (publicDeck['idiot'] ?? 0) > 0 ||
    (publicDeck['pacifist'] ?? 0) > 0;
  const hasAliveSpecial = players.some(
    (p) =>
      p.alive &&
      (p.currentRoleId === 'mayor' ||
        p.currentRoleId === 'idiot' ||
        p.currentRoleId === 'pacifist'),
  );
  return hasDeckSpecial || hasAliveSpecial;
}

export function getEligibleDayVoters(
  players: readonly PlayerRuntimeState[],
  currentDay: number,
): PlayerRuntimeState[] {
  return players.filter((p) => p.alive && p.banishedForDay !== currentDay);
}

export function getEligibleLynchCandidates(
  players: readonly PlayerRuntimeState[],
  currentDay: number,
  revoteCandidateIds: readonly string[] | null,
): PlayerRuntimeState[] {
  return players.filter((p) => {
    if (!p.alive || p.banishedForDay === currentDay) return false;
    if (revoteCandidateIds && revoteCandidateIds.length > 0) {
      return revoteCandidateIds.includes(p.id);
    }
    return true;
  });
}

export function validateBallotChoice(
  voter: PlayerRuntimeState,
  targetId: string | null,
  eligibleCandidates: readonly PlayerRuntimeState[],
): { valid: boolean; normalizedTargetId: string | null; reason?: string } {
  if (voter.currentRoleId === 'pacifist') {
    if (targetId !== null) {
      return {
        valid: false,
        normalizedTargetId: null,
        reason: 'Người yêu hòa bình luôn phải bỏ phiếu tha sống (Bỏ qua).',
      };
    }
    return { valid: true, normalizedTargetId: null };
  }

  if (voter.currentRoleId === 'idiot') {
    const nonSelfTargets = eligibleCandidates.filter((c) => c.id !== voter.id);
    if (targetId === null && nonSelfTargets.length > 0) {
      return {
        valid: false,
        normalizedTargetId: nonSelfTargets[0]!.id,
        reason: 'Thằng ngốc bắt buộc phải bỏ phiếu treo cổ một người chơi khác.',
      };
    }
  }

  if (targetId !== null && !eligibleCandidates.some((c) => c.id === targetId)) {
    return {
      valid: false,
      normalizedTargetId: null,
      reason: 'Mục tiêu biểu quyết không hợp lệ.',
    };
  }

  return { valid: true, normalizedTargetId: targetId };
}

export function resolveDayVotes(
  ballots: Record<string, string | null>,
  players: readonly PlayerRuntimeState[],
  currentDay: number,
  revoteCandidateIds: readonly string[] | null = null,
): DayVoteResolution {
  const voters = getEligibleDayVoters(players, currentDay);
  const candidates = getEligibleLynchCandidates(players, currentDay, revoteCandidateIds);
  const candidateIds = new Set(candidates.map((c) => c.id));
  const counts: Record<string, number> = {};
  const notes: string[] = [];

  for (const c of candidates) {
    counts[c.id] = 0;
  }

  for (const voter of voters) {
    let targetId = ballots[voter.id] ?? null;

    if (voter.currentRoleId === 'pacifist') {
      if (targetId !== null) {
        notes.push(`${voter.name} (Người yêu hòa bình) được chuyển thành phiếu tha sống.`);
      }
      targetId = null;
    } else if (voter.currentRoleId === 'idiot' && targetId === null) {
      const fallback = candidates.find((c) => c.id !== voter.id);
      if (fallback) {
        targetId = fallback.id;
        notes.push(`${voter.name} (Thằng ngốc) bắt buộc tính phiếu tán thành.`);
      }
    }

    if (targetId && candidateIds.has(targetId)) {
      const weight = voter.currentRoleId === 'mayor' ? 2 : 1;
      counts[targetId] = (counts[targetId] ?? 0) + weight;
    }
  }

  const maxVotes = Math.max(0, ...Object.values(counts));
  if (maxVotes <= 0) {
    return {
      lynchedPlayerId: null,
      princeRevealedId: null,
      endDayImmediately: false,
      isTie: false,
      tiedPlayerIds: [],
      counts,
      notes: [...notes, 'Không có ai nhận phiếu treo cổ.'],
    };
  }

  const topIds = Object.entries(counts)
    .filter(([, score]) => score === maxVotes)
    .map(([id]) => id);

  if (topIds.length > 1) {
    return {
      lynchedPlayerId: null,
      princeRevealedId: null,
      endDayImmediately: false,
      isTie: true,
      tiedPlayerIds: topIds,
      counts,
      notes: [...notes, `Hòa phiếu với ${maxVotes} phiếu giữa ${topIds.length} người.`],
    };
  }

  const targetId = topIds[0]!;
  const target = players.find((p) => p.id === targetId);
  if (target && target.currentRoleId === 'prince' && !target.princeImmunityUsed) {
    return {
      lynchedPlayerId: null,
      princeRevealedId: target.id,
      endDayImmediately: true,
      isTie: false,
      tiedPlayerIds: [],
      counts,
      notes: [
        ...notes,
        `${target.name} lật bài Hoàng tử, miễn tử treo cổ và kết thúc ngay ban ngày.`,
      ],
    };
  }

  return {
    lynchedPlayerId: targetId,
    princeRevealedId: null,
    endDayImmediately: false,
    isTie: false,
    tiedPlayerIds: [],
    counts,
    notes,
  };
}

export function resolveQuickDayLynch(
  targetId: string | null,
  players: readonly PlayerRuntimeState[],
): DayVoteResolution {
  if (!targetId) {
    return {
      lynchedPlayerId: null,
      princeRevealedId: null,
      endDayImmediately: false,
      isTie: false,
      tiedPlayerIds: [],
      counts: {},
      notes: ['Ngôi làng quyết định không treo cổ ai hôm nay.'],
    };
  }

  const target = players.find((p) => p.id === targetId && p.alive);
  if (!target) {
    return {
      lynchedPlayerId: null,
      princeRevealedId: null,
      endDayImmediately: false,
      isTie: false,
      tiedPlayerIds: [],
      counts: {},
      notes: ['Mục tiêu không hợp lệ.'],
    };
  }

  if (target.currentRoleId === 'prince' && !target.princeImmunityUsed) {
    return {
      lynchedPlayerId: null,
      princeRevealedId: target.id,
      endDayImmediately: true,
      isTie: false,
      tiedPlayerIds: [],
      counts: { [targetId]: 1 },
      notes: [`${target.name} lật bài Hoàng tử, miễn tử treo cổ và kết thúc ngay ban ngày.`],
    };
  }

  return {
    lynchedPlayerId: target.id,
    princeRevealedId: null,
    endDayImmediately: false,
    isTie: false,
    tiedPlayerIds: [],
    counts: { [targetId]: 1 },
    notes: [],
  };
}
