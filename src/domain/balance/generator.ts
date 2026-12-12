import { CURATED_PRESETS } from '@/data/presets/deckPresets';
import { SUPPORTED_ROLES, getRoleById } from '@/data/roles';
import { SeededRandom } from '@/domain/prng/seededRandom';
import type {
  CardInventory,
  DeckAllocation,
  DeckRecommendation,
  GameConfig,
  RoleDefinition,
} from '@/domain/types';
import {
  computeAverageDifficulty,
  computeDeckHash,
  estimateMatchDurationMinutes,
  getFactionCounts,
  getHighlightedInteractions,
  scoreDeck,
} from './scorer';
import { countDeckCards, normalizeAllocation, validateDeck } from './validator';

export interface GenerateDecksInput {
  config: GameConfig;
  inventory: CardInventory;
  lockedRoles?: DeckAllocation;
  recentDeckHashes?: string[];
  desiredCount?: number;
}

function getTargetWolfRange(playerCount: number): { min: number; max: number } {
  if (playerCount <= 5) return { min: 1, max: 1 };
  if (playerCount <= 7) return { min: 1, max: 2 };
  if (playerCount <= 9) return { min: 2, max: 3 };
  if (playerCount <= 12) return { min: 2, max: 4 };
  return { min: 3, max: 4 };
}

function getEligibleRoles(config: GameConfig, lockedRoles: DeckAllocation): RoleDefinition[] {
  const lockedIds = new Set(Object.keys(lockedRoles).filter((id) => (lockedRoles[id] ?? 0) > 0));
  const maxDifficulty =
    config.experience === 'beginner' ? 2 : config.experience === 'intermediate' ? 4 : 5;

  return SUPPORTED_ROLES.filter((role) => {
    if (role.id === 'villager' || role.id === 'werewolf') return true;
    if (lockedIds.has(role.id)) return true;
    if (!config.enabledExpansions.includes(role.expansion)) return false;
    if (role.difficulty > maxDifficulty && config.playStyle !== 'chaos') return false;
    if (config.playStyle === 'classic') {
      if (role.faction === 'third_party') return false;
      if (role.id === 'lycan' || role.id === 'cursed') return false;
    }
    return true;
  });
}

function buildStyleDescriptiveName(allocation: DeckAllocation, config: GameConfig, index: number): {
  name: string;
  description: string;
} {
  const has = (id: string) => (allocation[id] ?? 0) > 0;
  if (has('cult_leader')) {
    return {
      name: `Đêm Giáo Phái #${index + 1}`,
      description: 'Có Trưởng giáo phái tạo áp lực phe thứ ba song song cuộc đấu Dân – Sói.',
    };
  }
  if (has('cupid') || has('doppelganger')) {
    return {
      name: `Số Phận Đan Xen #${index + 1}`,
      description: 'Tổ hợp mang yếu tố ghép đôi / biến đổi vai trò giàu kịch tính.',
    };
  }
  if (has('witch') && has('bodyguard')) {
    return {
      name: `Thành Trì Bảo Hộ #${index + 1}`,
      description: 'Tuyến phòng ngự chắc chắn kết hợp Bảo vệ và Phù thủy.',
    };
  }
  if (has('lycan') || has('cursed') || has('minion')) {
    return {
      name: `Màn Sương Nghi Ngờ #${index + 1}`,
      description: 'Phe Sói có nhiều công cụ gây nhiễu thông tin suy luận.',
    };
  }
  const styleLabel =
    config.playStyle === 'classic'
      ? 'Cổ Điển Cân Bằng'
      : config.playStyle === 'tactical'
        ? 'Chiến Thuật Đấu Trí'
        : 'Biến Số Hỗn Loạn';
  return {
    name: `${styleLabel} #${index + 1}`,
    description: `Tổ hợp đề xuất cho ${config.playerCount} người chơi, ưu tiên tương tác cân bằng.`,
  };
}

function buildRecommendationObject(
  id: string,
  name: string,
  description: string,
  allocation: DeckAllocation,
  config: GameConfig,
  inventory: CardInventory,
  recentDeckHashes: string[],
): DeckRecommendation {
  const normalized = normalizeAllocation(allocation);
  const balance = scoreDeck(normalized, config, recentDeckHashes);
  const validation = validateDeck(normalized, config.playerCount, inventory);
  const hasWitch = (normalized['witch'] ?? 0) > 0;

  return {
    id,
    name,
    description,
    allocation: normalized,
    hash: computeDeckHash(normalized),
    balance,
    averageDifficulty: computeAverageDifficulty(normalized),
    estimatedMinutes: estimateMatchDurationMinutes(normalized, config),
    nightRoundCount: hasWitch ? 2 : 1,
    highlightedInteractions: getHighlightedInteractions(normalized),
    warnings: validation.warnings.map((w) => w.message),
    factionCounts: getFactionCounts(normalized),
  };
}

export function generateDeckRecommendations(
  input: GenerateDecksInput,
  rng: SeededRandom = new SeededRandom(input.config.seed),
): DeckRecommendation[] {
  const { config, inventory } = input;
  const locked = normalizeAllocation(input.lockedRoles ?? {});
  const recentHashes = input.recentDeckHashes ?? [];
  const desiredCount = Math.min(5, Math.max(3, input.desiredCount ?? 4));
  const playerCount = config.playerCount;

  const candidateMap = new Map<
    string,
    { allocation: DeckAllocation; name?: string; description?: string }
  >();

  const matchesLocked = (alloc: DeckAllocation): boolean => {
    for (const [roleId, minQty] of Object.entries(locked)) {
      if ((alloc[roleId] ?? 0) < minQty) {
        return false;
      }
    }
    return true;
  };

  // 1. Seed from matching curated presets first
  for (const preset of CURATED_PRESETS) {
    if (preset.playerCount !== playerCount) continue;
    if (!matchesLocked(preset.allocation)) continue;
    const validation = validateDeck(preset.allocation, playerCount, inventory);
    if (!validation.valid) continue;
    const hash = computeDeckHash(preset.allocation);
    if (!candidateMap.has(hash)) {
      candidateMap.set(hash, {
        allocation: preset.allocation,
        name: preset.name,
        description: preset.description,
      });
    }
  }

  // 2. Constraint Satisfaction + Backtracking Generator
  const eligibleRoles = getEligibleRoles(config, locked);
  const specialCandidates = rng.shuffle(
    eligibleRoles.filter((r) => r.id !== 'villager' && r.id !== 'werewolf'),
  );
  const wolfSpecials = specialCandidates.filter((r) => r.faction === 'werewolf');
  const nonWolfSpecials = specialCandidates.filter((r) => r.faction !== 'werewolf');

  const wolfRange = getTargetWolfRange(playerCount);
  const lockedCount = countDeckCards(locked);
  const remainingSlots = playerCount - lockedCount;

  const maxCandidatesToCollect = 90;
  let searchIterations = 0;
  const maxSearchIterations = 2400;

  if (remainingSlots >= 0) {
    // Backtrack picking wolf-team size & special role combinations
    const working: DeckAllocation = { ...locked };

    // Ensure dependencies of locked roles are auto-populated if free slots remain
    for (const roleId of Object.keys(locked)) {
      const role = getRoleById(roleId);
      if (!role) continue;
      for (const depId of role.dependencies) {
        if (depId === 'mason') {
          if ((working['mason'] ?? 0) < 2) {
            working['mason'] = Math.min(inventory['mason'] ?? 2, 2);
          }
        } else if ((working[depId] ?? 0) === 0 && (inventory[depId] ?? 0) > 0) {
          working[depId] = 1;
        }
      }
    }

    const tryRecord = (alloc: DeckAllocation) => {
      const validation = validateDeck(alloc, playerCount, inventory);
      if (!validation.valid) return;
      const hash = computeDeckHash(alloc);
      if (!candidateMap.has(hash)) {
        candidateMap.set(hash, { allocation: { ...alloc } });
      }
    };

    const backtrack = (
      current: DeckAllocation,
      slotsLeft: number,
      idx: number,
      pool: RoleDefinition[],
      wolvesAssigned: number,
      targetWolves: number,
    ) => {
      if (candidateMap.size >= maxCandidatesToCollect || searchIterations >= maxSearchIterations) {
        return;
      }
      searchIterations++;

      if (slotsLeft === 0) {
        tryRecord(current);
        return;
      }

      // Fill remaining slots directly with regular Villagers / Werewolves as leaf candidate
      const neededWolves = Math.max(0, targetWolves - wolvesAssigned);
      if (neededWolves <= slotsLeft) {
        const leaf = { ...current };
        if (neededWolves > 0) {
          leaf['werewolf'] = (leaf['werewolf'] ?? 0) + neededWolves;
        }
        const remVillagers = slotsLeft - neededWolves;
        if (remVillagers > 0) {
          leaf['villager'] = (leaf['villager'] ?? 0) + remVillagers;
        }
        tryRecord(leaf);
      }

      if (idx >= pool.length || slotsLeft <= 0) {
        return;
      }

      const role = pool[idx]!;
      const maxInv = inventory[role.id] ?? 0;
      const already = current[role.id] ?? 0;
      const maxCopyForRole = role.id === 'mason' ? Math.min(2, maxInv) : Math.min(1, maxInv);

      // Branch 1: Include this special role if feasible
      if (already < maxCopyForRole) {
        const addCount = role.id === 'mason' && already === 0 ? 2 : 1;
        const wolfCost = role.canParticipateInWolfAttack ? addCount : 0;
        const canFitWolves = wolvesAssigned + wolfCost <= targetWolves;
        if (addCount <= slotsLeft && canFitWolves) {
          const next = { ...current, [role.id]: already + addCount };
          let extraCost = 0;
          let depOk = true;
          for (const depId of role.dependencies) {
            if (depId !== 'mason' && (next[depId] ?? 0) === 0) {
              const depRole = getRoleById(depId);
              if (
                depRole &&
                depRole.supported &&
                (inventory[depId] ?? 0) >= 1 &&
                addCount + extraCost + 1 <= slotsLeft
              ) {
                next[depId] = 1;
                extraCost += 1;
              } else {
                depOk = false;
              }
            }
          }
          if (depOk) {
            backtrack(
              next,
              slotsLeft - addCount - extraCost,
              idx + 1,
              pool,
              wolvesAssigned + wolfCost,
              targetWolves,
            );
          }
        }
      }

      // Branch 2: Skip this role
      backtrack(current, slotsLeft, idx + 1, pool, wolvesAssigned, targetWolves);
    };

    const initialPool = rng.shuffle([
      ...wolfSpecials.slice(0, 3),
      ...nonWolfSpecials.slice(0, 9),
    ]);

    const currentLockedWolves = Object.entries(working).reduce((sum, [id, qty]) => {
      const r = getRoleById(id);
      return sum + (r?.canParticipateInWolfAttack ? qty : 0);
    }, 0);
    const workingSlotsLeft = playerCount - countDeckCards(working);

    if (workingSlotsLeft >= 0) {
      for (
        let targetWolves = Math.max(wolfRange.min, currentLockedWolves);
        targetWolves <= wolfRange.max;
        targetWolves++
      ) {
        backtrack(
          working,
          workingSlotsLeft,
          0,
          initialPool,
          currentLockedWolves,
          targetWolves,
        );
      }
    }

    // Fallback: guarantee at least one valid deck by filling locked roles with Werewolf + Villagers
    if (candidateMap.size === 0 && workingSlotsLeft >= 0) {
      const fallback = { ...working };
      const addWolf = currentLockedWolves === 0 && workingSlotsLeft >= 1 ? 1 : 0;
      if (addWolf > 0) {
        fallback['werewolf'] = (fallback['werewolf'] ?? 0) + addWolf;
      }
      const addVillager = workingSlotsLeft - addWolf;
      if (addVillager > 0) {
        fallback['villager'] = (fallback['villager'] ?? 0) + addVillager;
      }
      tryRecord(fallback);
    }
  }

  // 3. Score and rank candidates
  const scored: DeckRecommendation[] = [];
  let idxCounter = 0;
  for (const [, entry] of candidateMap) {
    const meta =
      entry.name && entry.description
        ? { name: entry.name, description: entry.description }
        : buildStyleDescriptiveName(entry.allocation, config, idxCounter);
    idxCounter++;
    scored.push(
      buildRecommendationObject(
        `rec_${idxCounter}`,
        meta.name,
        meta.description,
        entry.allocation,
        config,
        inventory,
        recentHashes,
      ),
    );
  }

  const balancedOnly = scored.filter((s) => s.balance.verdict !== 'Mất cân bằng');
  const finalPool = balancedOnly.length > 0 ? balancedOnly : scored;

  finalPool.sort((a, b) => b.balance.compositeScore - a.balance.compositeScore);

  if (finalPool.length <= desiredCount) {
    return finalPool;
  }

  // 4. Keep best curated/top anchor + Weighted Random selection from top pool for variety
  const chosen: DeckRecommendation[] = [];
  const chosenHashes = new Set<string>();

  const best = finalPool[0]!;
  chosen.push(best);
  chosenHashes.add(best.hash);

  const pool = finalPool.slice(1, Math.min(finalPool.length, 18));
  while (chosen.length < desiredCount && pool.length > 0) {
    const weighted = pool.map((rec) => ({
      item: rec,
      weight: Math.pow(Math.max(10, rec.balance.compositeScore), 2),
    }));
    const picked = rng.weightedPick(weighted);
    if (!picked) break;
    if (!chosenHashes.has(picked.hash)) {
      chosen.push(picked);
      chosenHashes.add(picked.hash);
    }
    const removeIdx = pool.findIndex((item) => item.hash === picked.hash);
    if (removeIdx >= 0) {
      pool.splice(removeIdx, 1);
    }
  }

  return chosen;
}
