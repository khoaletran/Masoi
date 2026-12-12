import { getRoleById } from '@/data/roles';
import type {
  BalanceBreakdown,
  DeckAllocation,
  Faction,
  GameConfig,
} from '@/domain/types';

export function computeDeckHash(allocation: DeckAllocation): string {
  return Object.entries(allocation)
    .filter(([, count]) => count > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, count]) => `${id}:${count}`)
    .join('|');
}

function clamp100(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getHighlightedInteractions(allocation: DeckAllocation): string[] {
  const has = (id: string) => (allocation[id] ?? 0) > 0;
  const notes: string[] = [];

  if (has('seer') && has('bodyguard')) {
    notes.push('Tiên tri + Bảo vệ: Bảo vệ có thể che chở nguồn soi thông tin cho làng.');
  }
  if (has('seer') && has('lycan')) {
    notes.push('Tiên tri + Người hóa sói: Tiên tri soi nhầm Người hóa sói thành Ma sói.');
  }
  if (has('seer') && has('apprentice_seer')) {
    notes.push('Tiên tri + Tiên tri tập sự: Kế thừa khả năng soi nếu Tiên tri ngã xuống.');
  }
  if (has('seer') && has('minion')) {
    notes.push('Tiên tri + Kẻ phản bội: Kẻ phản bội soi ra Dân nhưng biết rõ đồng đội Sói.');
  }
  if (has('seer') && has('sorceress')) {
    notes.push('Tiên tri + Pháp sư sói: Cuộc đấu trí truy tìm lẫn nhau giữa hai phe.');
  }
  if (has('witch')) {
    notes.push('Phù thủy: Mở vòng phản ứng thứ 2 mỗi đêm với bình cứu và bình độc.');
  }
  if (has('cursed')) {
    notes.push('Kẻ bị nguyền rủa: Có thể chuyển sang phe Sói nếu bị Sói cắn.');
  }
  if (has('wolf_cub')) {
    notes.push('Sói con: Nếu bị loại, bầy Sói được tấn công tới 2 mục tiêu đêm kế tiếp.');
  }
  if (has('cupid')) {
    notes.push('Thần tình yêu: Ghép đôi sinh mệnh, có thể sinh ra Cặp đôi khác phe.');
  }
  if (has('diseased')) {
    notes.push('Người bệnh: Làm bầy Sói mất lượt tấn công ở đêm sau nếu bị cắn.');
  }
  if (has('idiot') && has('pacifist')) {
    notes.push('Thằng ngốc + Người yêu hòa bình: Tạo đối trọng thú vị trong biểu quyết ban ngày.');
  }
  if (has('cult_leader')) {
    notes.push('Trưởng giáo phái: Phe thứ ba âm thầm thu phục cả bàn trước khi Dân hoặc Sói thắng.');
  }
  if (has('doppelganger')) {
    notes.push('Nhân bản: Theo dõi một mục tiêu đêm đầu và thừa kế vai trò khi người đó chết.');
  }
  if (has('pi')) {
    notes.push('Thám tử: Kiểm tra cụm 3 ghế liền kề một lần duy nhất trong trận.');
  }

  return notes.slice(0, 4);
}

export function scoreDeck(
  allocation: DeckAllocation,
  config: Pick<
    GameConfig,
    'playerCount' | 'playStyle' | 'experience' | 'turnDurationSeconds' | 'discussionDurationSeconds'
  >,
  recentDeckHashes: readonly string[] = [],
): BalanceBreakdown {
  let rawBalanceScore = 0;
  let wolfCount = 0;
  let villagerCount = 0;
  let thirdPartyCount = 0;
  let difficultySum = 0;
  let totalCards = 0;
  let specialCount = 0;

  const roleIds = Object.keys(allocation).filter((id) => (allocation[id] ?? 0) > 0);

  for (const id of roleIds) {
    const qty = allocation[id] ?? 0;
    const role = getRoleById(id);
    if (!role) continue;

    totalCards += qty;
    difficultySum += role.difficulty * qty;
    if (role.balanceScore !== null) {
      rawBalanceScore += role.balanceScore * qty;
    }

    if (role.faction === 'werewolf') {
      wolfCount += qty;
    } else if (role.faction === 'third_party') {
      thirdPartyCount += qty;
    } else {
      villagerCount += qty;
    }

    if (role.id !== 'villager' && role.id !== 'werewolf') {
      specialCount += qty;
    }
  }

  const maxTolerance = Math.max(6, config.playerCount * 1.15);
  const balancePointsScore = clamp100(100 * (1 - Math.abs(rawBalanceScore) / maxTolerance));

  // Interaction score (25%): reward synergies & counterplay
  let synergyPairs = 0;
  for (const idA of roleIds) {
    const roleA = getRoleById(idA);
    if (!roleA) continue;
    for (const idB of roleIds) {
      if (idA === idB) continue;
      if (roleA.synergies.includes(idB) || roleA.counters.includes(idB)) {
        synergyPairs += 1;
      }
    }
  }
  const interactionScore = clamp100(45 + Math.min(55, synergyPairs * 6.5));

  // Faction ratio score (20%): ideal wolf team ratio ~ 22% - 34%
  const wolfRatio = totalCards > 0 ? wolfCount / totalCards : 0;
  const targetRatio = config.playerCount <= 7 ? 0.28 : 0.26;
  const ratioDiff = Math.abs(wolfRatio - targetRatio);
  const factionRatioScore = clamp100(100 - ratioDiff * 280);

  // Experience & style fit (10%)
  const avgDiff = totalCards > 0 ? difficultySum / totalCards : 1;
  const targetDiff =
    config.experience === 'beginner' ? 1.5 : config.experience === 'intermediate' ? 2.1 : 2.7;
  const diffPenalty = Math.abs(avgDiff - targetDiff) * 28;
  const styleBonus =
    config.playStyle === 'classic'
      ? specialCount <= Math.ceil(config.playerCount * 0.65)
        ? 15
        : -10
      : config.playStyle === 'chaos'
        ? thirdPartyCount > 0 || (allocation['cupid'] ?? 0) > 0 || (allocation['doppelganger'] ?? 0) > 0
          ? 20
          : -10
        : 10;
  const experienceFitScore = clamp100(85 - diffPenalty + styleBonus);

  // Diversity score (5%)
  const hash = computeDeckHash(allocation);
  const diversityScore = recentDeckHashes.includes(hash) ? 35 : 100;

  const compositeScore = clamp100(
    balancePointsScore * 0.4 +
      interactionScore * 0.25 +
      factionRatioScore * 0.2 +
      experienceFitScore * 0.1 +
      diversityScore * 0.05,
  );

  let verdict: BalanceBreakdown['verdict'] = 'Cân bằng tốt';
  if (Math.abs(rawBalanceScore) > 9 || compositeScore < 48) {
    verdict = 'Mất cân bằng';
  } else if (rawBalanceScore > 4) {
    verdict = 'Hơi nghiêng phe Dân';
  } else if (rawBalanceScore < -4) {
    verdict = 'Hơi nghiêng phe Sói';
  }

  return {
    rawBalanceScore,
    balancePointsScore,
    interactionScore,
    factionRatioScore,
    experienceFitScore,
    diversityScore,
    compositeScore,
    verdict,
    wolfCount,
    villagerCount,
    thirdPartyCount,
  };
}

export function getFactionCounts(allocation: DeckAllocation): Record<Faction, number> {
  const counts: Record<Faction, number> = {
    villager: 0,
    werewolf: 0,
    third_party: 0,
    lovers: 0,
  };
  for (const [id, qty] of Object.entries(allocation)) {
    const role = getRoleById(id);
    if (!role || qty <= 0) continue;
    counts[role.faction] += qty;
  }
  return counts;
}

export function estimateMatchDurationMinutes(
  allocation: DeckAllocation,
  config: Pick<GameConfig, 'playerCount' | 'turnDurationSeconds' | 'discussionDurationSeconds'>,
): number {
  const hasWitch = (allocation['witch'] ?? 0) > 0;
  const nightRounds = hasWitch ? 2 : 1;
  const approxCycles = Math.max(2, Math.ceil(config.playerCount / 2.2));
  const nightSecPerCycle = config.playerCount * config.turnDurationSeconds * nightRounds * 0.7;
  const daySecPerCycle = Math.min(config.discussionDurationSeconds, 180) + 45;
  return Math.max(10, Math.round((approxCycles * (nightSecPerCycle + daySecPerCycle)) / 60));
}

export function computeAverageDifficulty(allocation: DeckAllocation): number {
  let sum = 0;
  let total = 0;
  for (const [id, qty] of Object.entries(allocation)) {
    const role = getRoleById(id);
    if (!role || qty <= 0) continue;
    sum += role.difficulty * qty;
    total += qty;
  }
  return total > 0 ? Number((sum / total).toFixed(1)) : 1;
}
