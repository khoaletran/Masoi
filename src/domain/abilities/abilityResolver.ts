import { getRoleById } from '@/data/roles';
import type {
  GameAction,
  GameEvent,
  PlayerRuntimeState,
  PrivateTurnOutcome,
} from '@/domain/types';

export interface InvestigationComputation {
  outcomeLabel: string;
  isPositive: boolean;
  details: string[];
}

export function getLivingNeighbors(
  players: readonly PlayerRuntimeState[],
  centerPlayerId: string,
): { left: PlayerRuntimeState | null; right: PlayerRuntimeState | null } {
  const aliveSorted = [...players]
    .filter((p) => p.alive)
    .sort((a, b) => a.seatIndex - b.seatIndex);
  const idx = aliveSorted.findIndex((p) => p.id === centerPlayerId);
  if (idx === -1 || aliveSorted.length <= 1) {
    return { left: null, right: null };
  }
  const leftIdx = (idx - 1 + aliveSorted.length) % aliveSorted.length;
  const rightIdx = (idx + 1) % aliveSorted.length;
  const left = aliveSorted[leftIdx] ?? null;
  const right = aliveSorted[rightIdx] ?? null;
  return {
    left: left && left.id !== centerPlayerId ? left : null,
    right: right && right.id !== centerPlayerId && right.id !== left?.id ? right : null,
  };
}

export function evaluateInvestigation(
  actor: PlayerRuntimeState,
  targetIds: readonly string[],
  players: readonly PlayerRuntimeState[],
): InvestigationComputation {
  const targetId = targetIds[0];
  const target = players.find((p) => p.id === targetId && p.alive);
  if (!target) {
    return {
      outcomeLabel: 'Không có mục tiêu hợp lệ.',
      isPositive: false,
      details: ['Không thực hiện soi đêm nay.'],
    };
  }

  switch (actor.currentRoleId) {
    case 'seer': {
      const isWolf = target.seerPerceivedAsWolf;
      return {
        outcomeLabel: isWolf ? 'Ma sói' : 'Không phải Ma sói',
        isPositive: isWolf,
        details: [
          `${target.name} thuộc nhóm: ${isWolf ? 'MA SÓI (Nguy hiểm)' : 'Dân làng / Phe khác (Không phải Sói)'}.`,
        ],
      };
    }
    case 'aura_seer': {
      const isSpecial =
        target.currentRoleId !== 'villager' && target.currentRoleId !== 'werewolf';
      return {
        outcomeLabel: isSpecial ? 'Có chức năng đặc biệt' : 'Dân thường hoặc Sói thường',
        isPositive: isSpecial,
        details: [
          `${target.name} ${isSpecial ? 'SỞ HỮU chức năng đặc biệt' : 'KHÔNG có chức năng đặc biệt (Dân hoặc Sói thường)'}.`,
        ],
      };
    }
    case 'pi': {
      const { left, right } = getLivingNeighbors(players, target.id);
      const cluster = [target, ...(left ? [left] : []), ...(right ? [right] : [])];
      const hasWolf = cluster.some((p) => p.seerPerceivedAsWolf);
      const names = cluster.map((p) => p.name).join(', ');
      return {
        outcomeLabel: hasWolf ? 'Phát hiện Ma sói trong cụm 3 ghế' : 'Cụm 3 ghế hoàn toàn an toàn',
        isPositive: hasWolf,
        details: [
          `Cụm kiểm tra (${names}): ${hasWolf ? 'CÓ ÍT NHẤT 1 MA SÓI' : 'KHÔNG CÓ MA SÓI NÀO'}.`,
        ],
      };
    }
    case 'sorceress': {
      const isSeer = target.currentRoleId === 'seer';
      return {
        outcomeLabel: isSeer ? 'Là Tiên tri' : 'Không phải Tiên tri',
        isPositive: isSeer,
        details: [`${target.name} ${isSeer ? 'CHÍNH LÀ TIÊN TRI' : 'không phải là Tiên tri'}.`],
      };
    }
    default:
      return {
        outcomeLabel: 'Đã ghi nhận.',
        isPositive: false,
        details: [],
      };
  }
}

export function computeRemainingUses(
  player: PlayerRuntimeState,
  abilityId: string,
  maxUses: number | null,
): number {
  if (maxUses === null) return 999;
  const used = player.abilityUses[abilityId] ?? 0;
  return Math.max(0, maxUses - used);
}

export function buildImmediateActionOutcome(
  actor: PlayerRuntimeState,
  action: GameAction,
  players: readonly PlayerRuntimeState[],
): { outcome: PrivateTurnOutcome; investigationEvent?: GameEvent } {
  const nightLabel = `Đêm ${action.nightNumber}`;
  const targetNames = action.targetIds
    .map((id) => players.find((p) => p.id === id)?.name ?? '')
    .filter(Boolean);

  if (
    action.kind === 'SEER_INSPECT' ||
    action.kind === 'AURA_SEER_INSPECT' ||
    action.kind === 'PI_INSPECT' ||
    action.kind === 'SORCERESS_INSPECT'
  ) {
    if (action.skip || action.targetIds.length === 0) {
      return {
        outcome: {
          playerId: actor.id,
          heading: 'Đã bỏ qua lượt',
          summary: 'Bạn đã giữ lại lượt sử dụng kỹ năng cho đêm sau.',
          details: [],
        },
      };
    }
    const result = evaluateInvestigation(actor, action.targetIds, players);
    const invEvent: GameEvent = {
      id: `inv_${action.nightNumber}_${actor.id}`,
      nightOrDay: nightLabel,
      type: 'INVESTIGATION_RESULT',
      actorId: actor.id,
      roleId: actor.currentRoleId,
      targetIds: action.targetIds,
      outcomeLabel: result.outcomeLabel,
      isPositive: result.isPositive,
      timestamp: action.timestamp,
    };
    return {
      outcome: {
        playerId: actor.id,
        heading: 'Kết quả soi đêm',
        summary: result.outcomeLabel,
        details: result.details,
      },
      investigationEvent: invEvent,
    };
  }

  if (action.kind === 'DRUNK_REVEAL_ACK') {
    const actualRole = actor.drunkActualRoleId ? getRoleById(actor.drunkActualRoleId) : undefined;
    return {
      outcome: {
        playerId: actor.id,
        heading: 'Bạn đã tỉnh rượu',
        summary: `Thân phận thật sự của bạn là: ${actualRole?.name ?? 'Dân làng'}`,
        details: [
          actualRole?.description ?? 'Từ đêm này bạn hoạt động theo vai trò thật của mình.',
        ],
      },
    };
  }

  if (action.kind === 'WITCH_ACTION') {
    const parts: string[] = [];
    if (action.healVictimId) {
      const saved = players.find((p) => p.id === action.healVictimId);
      parts.push(`Đã dùng bình cứu cho ${saved?.name ?? 'nạn nhân'}.`);
    }
    if (action.poisonTargetId) {
      const poisoned = players.find((p) => p.id === action.poisonTargetId);
      parts.push(`Đã dùng bình độc nhắm vào ${poisoned?.name ?? 'mục tiêu'}.`);
    }
    if (parts.length === 0) {
      parts.push('Bạn chọn không sử dụng bình thuốc nào trong đêm nay.');
    }
    return {
      outcome: {
        playerId: actor.id,
        heading: 'Đã ghi nhận lựa chọn',
        summary: parts.join(' '),
        details: [],
      },
    };
  }

  return {
    outcome: {
      playerId: actor.id,
      heading: 'Đã ghi nhận lựa chọn',
      summary:
        targetNames.length > 0
          ? `Lựa chọn của bạn (${targetNames.join(', ')}) đã được lưu bí mật.`
          : 'Hành động của bạn đã được lưu bí mật.',
      details: [],
    },
  };
}
