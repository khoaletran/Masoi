import { getRoleById } from '@/data/roles';
import type { GameEvent, PlayerRuntimeState, PublicEventEntry } from '@/domain/types';

// Strict whitelist projection: strips all secret roles, wolf votes, seer results, and potion states.
export function projectPublicEvents(
  events: readonly GameEvent[],
  players: readonly PlayerRuntimeState[],
  revealRoleOnDeath: boolean,
): PublicEventEntry[] {
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const result: PublicEventEntry[] = [];

  for (const event of events) {
    switch (event.type) {
      case 'GAME_STARTED':
        result.push({
          id: event.id,
          nightOrDay: event.nightOrDay,
          type: event.type,
          message: 'Ngôi làng đã hình thành. Mọi người hãy kiểm tra bài bí mật và sẵn sàng.',
          highlightedPlayerIds: [],
          timestamp: event.timestamp,
        });
        break;

      case 'NIGHT_STARTED':
        result.push({
          id: event.id,
          nightOrDay: event.nightOrDay,
          type: event.type,
          message: `Đêm thứ ${event.nightNumber} buông xuống. Cả làng nhắm mắt và thực hiện lượt ẩn danh.`,
          highlightedPlayerIds: [],
          timestamp: event.timestamp,
        });
        break;

      case 'PLAYER_DIED': {
        const name = playerMap.get(event.playerId)?.name ?? event.playerId;
        const roleLabel =
          revealRoleOnDeath && event.revealedRoleId
            ? ` (${getRoleById(event.revealedRoleId)?.name ?? event.revealedRoleId})`
            : '';
        result.push({
          id: event.id,
          nightOrDay: event.nightOrDay,
          type: event.type,
          message: `${name}${roleLabel} đã rời khỏi ngôi làng.`,
          highlightedPlayerIds: [event.playerId],
          timestamp: event.timestamp,
        });
        break;
      }

      case 'PRINCE_IMMUNITY_TRIGGERED': {
        const name = playerMap.get(event.playerId)?.name ?? event.playerId;
        result.push({
          id: event.id,
          nightOrDay: event.nightOrDay,
          type: event.type,
          message: `${name} lật bài Hoàng tử, được miễn treo cổ và ngày lập tức kết thúc!`,
          highlightedPlayerIds: [event.playerId],
          timestamp: event.timestamp,
        });
        break;
      }

      case 'DAY_STARTED': {
        const deadNames = event.deadPlayerIds.map((id) => playerMap.get(id)?.name ?? id);
        const msg =
          deadNames.length === 0
            ? `Bình minh ngày ${event.dayNumber} yên bình — không có ai thiệt mạng trong đêm.`
            : `Bình minh ngày ${event.dayNumber}: ${deadNames.join(', ')} đã thiệt mạng trong đêm.`;
        result.push({
          id: event.id,
          nightOrDay: event.nightOrDay,
          type: event.type,
          message: msg,
          highlightedPlayerIds: event.deadPlayerIds,
          timestamp: event.timestamp,
        });
        break;
      }

      case 'VOTE_RESOLVED': {
        if (event.lynchedPlayerId) {
          const name = playerMap.get(event.lynchedPlayerId)?.name ?? event.lynchedPlayerId;
          result.push({
            id: event.id,
            nightOrDay: event.nightOrDay,
            type: event.type,
            message: `Ngôi làng quyết định treo cổ ${name}.`,
            highlightedPlayerIds: [event.lynchedPlayerId],
            timestamp: event.timestamp,
          });
        } else if (event.isTie) {
          result.push({
            id: event.id,
            nightOrDay: event.nightOrDay,
            type: event.type,
            message: 'Biểu quyết hòa phiếu — tiến hành bỏ phiếu lại hoặc kết thúc ngày.',
            highlightedPlayerIds: [],
            timestamp: event.timestamp,
          });
        }
        break;
      }

      case 'GAME_ENDED':
        result.push({
          id: event.id,
          nightOrDay: event.nightOrDay,
          type: event.type,
          message: event.result.summary,
          highlightedPlayerIds: event.result.winners.flatMap((w) => w.playerIds),
          timestamp: event.timestamp,
        });
        break;

      // Secret events MUST NEVER leak to PublicEventEntry
      case 'ACTION_SUBMITTED':
      case 'WOLF_VOTE_RESOLVED':
      case 'PLAYER_ATTACKED':
      case 'PLAYER_PROTECTED':
      case 'ROLE_CHANGED':
      case 'FACTION_CHANGED':
      case 'INVESTIGATION_RESULT':
        break;
    }
  }

  return result;
}
