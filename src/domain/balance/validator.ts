import { getRoleById } from '@/data/roles';
import type {
  CardInventory,
  DeckAllocation,
  DeckValidationIssue,
  DeckValidationResult,
} from '@/domain/types';

export function countDeckCards(allocation: DeckAllocation): number {
  return Object.values(allocation).reduce((sum, count) => sum + Math.max(0, count), 0);
}

export function normalizeAllocation(allocation: DeckAllocation): DeckAllocation {
  const normalized: DeckAllocation = {};
  for (const [roleId, count] of Object.entries(allocation)) {
    if (count > 0) {
      normalized[roleId] = count;
    }
  }
  return normalized;
}

export function validateDeck(
  allocation: DeckAllocation,
  playerCount: number,
  inventory: CardInventory,
): DeckValidationResult {
  const errors: DeckValidationIssue[] = [];
  const warnings: DeckValidationIssue[] = [];
  const deck = normalizeAllocation(allocation);
  const totalCards = countDeckCards(deck);

  if (totalCards !== playerCount) {
    errors.push({
      code: 'CARD_COUNT_MISMATCH',
      severity: 'error',
      message: `Tổng số lá bài (${totalCards}) phải bằng số người chơi (${playerCount}).`,
    });
  }

  let wolfAttackers = 0;
  let villagerOrNeutral = 0;
  let rawScore = 0;

  for (const [roleId, qty] of Object.entries(deck)) {
    const role = getRoleById(roleId);
    if (!role) {
      errors.push({
        code: 'UNKNOWN_ROLE',
        severity: 'error',
        message: `Nhân vật không tồn tại trong hệ thống: ${roleId}.`,
        roleIds: [roleId],
      });
      continue;
    }

    if (!role.supported) {
      errors.push({
        code: 'UNSUPPORTED_ROLE',
        severity: 'error',
        message: `Nhân vật "${role.name}" thuộc giai đoạn mở rộng (Phase 7), chưa hỗ trợ chạy trận tự động.`,
        roleIds: [roleId],
      });
    }

    const available = inventory[roleId] ?? 0;
    if (qty > available) {
      errors.push({
        code: 'EXCEEDS_INVENTORY',
        severity: 'error',
        message: `"${role.name}" yêu cầu ${qty} lá nhưng kho bài vật lý chỉ có ${available} lá.`,
        roleIds: [roleId],
      });
    }

    // Check explicit role dependencies
    for (const depId of role.dependencies) {
      if (depId === 'mason') {
        if (qty < 2) {
          errors.push({
            code: 'MASON_NEEDS_PAIR',
            severity: 'error',
            message: 'Sinh đôi cần tối thiểu 2 lá trong bộ bài để nhận diện nhau.',
            roleIds: ['mason'],
          });
        }
      } else if ((deck[depId] ?? 0) <= 0) {
        const depRole = getRoleById(depId);
        errors.push({
          code: 'MISSING_DEPENDENCY',
          severity: 'error',
          message: `"${role.name}" phụ thuộc vào "${depRole?.name ?? depId}" trong bộ bài.`,
          roleIds: [roleId, depId],
        });
      }
    }

    for (const conflictId of role.conflicts) {
      if ((deck[conflictId] ?? 0) > 0) {
        const conflictRole = getRoleById(conflictId);
        errors.push({
          code: 'ROLE_CONFLICT',
          severity: 'error',
          message: `"${role.name}" xung đột với "${conflictRole?.name ?? conflictId}".`,
          roleIds: [roleId, conflictId],
        });
      }
    }

    if (role.canParticipateInWolfAttack) {
      wolfAttackers += qty;
    } else {
      villagerOrNeutral += qty;
    }

    if (role.balanceScore !== null) {
      rawScore += role.balanceScore * qty;
    }
  }

  if (wolfAttackers < 1) {
    errors.push({
      code: 'NO_WOLF_ATTACKER',
      severity: 'error',
      message: 'Bộ bài bắt buộc phải có ít nhất 1 Sói có quyền tấn công ban đêm (Ma sói, Sói con hoặc Sói cô đơn).',
    });
  }

  if (villagerOrNeutral < 2) {
    errors.push({
      code: 'TOO_MANY_WOLVES',
      severity: 'error',
      message: 'Số lượng Sói quá cao khiến phe Dân lập tức thất thế ở đầu trận.',
    });
  }

  if (wolfAttackers >= villagerOrNeutral && totalCards > 0) {
    errors.push({
      code: 'WOLF_IMMEDIATE_PARITY',
      severity: 'error',
      message: 'Số lượng Sói tấn công không được lớn hơn hoặc bằng số người còn lại lúc bắt đầu.',
    });
  }

  if (Math.abs(rawScore) > 8) {
    warnings.push({
      code: 'HIGH_RAW_IMBALANCE',
      severity: 'warning',
      message: `Điểm cân bằng gốc (${rawScore > 0 ? `+${rawScore}` : rawScore}) đang lệch khá xa 0.`,
    });
  }

  if ((deck['lone_wolf'] ?? 0) > 0 && wolfAttackers === 1) {
    warnings.push({
      code: 'LONE_WOLF_SOLO',
      severity: 'warning',
      message: 'Sói cô đơn phát huy hay nhất khi đi cùng ít nhất 1 Sói khác.',
      roleIds: ['lone_wolf'],
    });
  }

  if ((deck['witch'] ?? 0) > 0) {
    warnings.push({
      code: 'WITCH_TWO_ROUNDS',
      severity: 'warning',
      message: 'Có Phù thủy trong bộ bài: mỗi đêm sẽ gồm 2 vòng Blind Turn (Hành động & Phản ứng).',
      roleIds: ['witch'],
    });
  }

  return {
    valid: errors.length === 0,
    totalCards,
    errors,
    warnings,
  };
}
