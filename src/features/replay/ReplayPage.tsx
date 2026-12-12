import { Lock, ScrollText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { getRoleName } from '@/data/roles';
import type { GameEvent, GameState } from '@/domain/types';
import { gameRepository } from '@/infrastructure/persistence/gameRepository';
import { Badge, PageShell, SurfaceCard } from '@/components/ui';

function formatEventLine(ev: GameEvent, state: GameState): string {
  const playerName = (id: string) =>
    state.players.find((p) => p.id === id)?.name ?? id;

  switch (ev.type) {
    case 'GAME_STARTED':
      return 'Khởi tạo ván đấu.';
    case 'NIGHT_STARTED':
      return `Bắt đầu Đêm ${ev.nightNumber}.`;
    case 'ACTION_SUBMITTED': {
      const actor = playerName(ev.action.playerId);
      const targets = ev.action.targetIds.map(playerName).join(', ');
      if (ev.action.kind === 'DECOY_SUSPECT') {
        return `${actor} thực hiện thao tác giả (nghi ngờ ${targets || 'không ai'}).`;
      }
      if (ev.action.kind === 'WITCH_ACTION') {
        const heal = ev.action.healVictimId ? `Cứu ${playerName(ev.action.healVictimId)}` : '';
        const poison = ev.action.poisonTargetId ? `Độc ${playerName(ev.action.poisonTargetId)}` : '';
        return `${actor} (Phù thủy): ${[heal, poison].filter(Boolean).join(', ') || 'Không dùng thuốc'}.`;
      }
      return `${actor} (${ev.action.kind}) -> ${targets || 'Bỏ qua'}.`;
    }
    case 'WOLF_VOTE_RESOLVED':
      return ev.skipped
        ? 'Bầy Sói bỏ qua lượt cắn.'
        : `Bầy Sói chốt mục tiêu: ${ev.targetIds.map(playerName).join(', ')}${ev.wasTie ? ' (xử lý hòa phiếu)' : ''}.`;
    case 'PLAYER_PROTECTED':
      return `${playerName(ev.playerId)} được bảo vệ bởi ${getRoleName(ev.byRoleId)}.`;
    case 'PLAYER_ATTACKED':
      return `${playerName(ev.playerId)} bị tấn công (${ev.source}).`;
    case 'INVESTIGATION_RESULT':
      return `${playerName(ev.actorId)} (${getRoleName(ev.roleId)}) soi ${ev.targetIds.map(playerName).join(', ')}: ${ev.outcomeLabel}.`;
    case 'ROLE_CHANGED':
      return `${playerName(ev.playerId)} đổi vai trò: ${getRoleName(ev.fromRoleId)} -> ${getRoleName(ev.toRoleId)}.`;
    case 'FACTION_CHANGED':
      return `${playerName(ev.playerId)} chuyển phe: ${ev.fromFaction} -> ${ev.toFaction}.`;
    case 'PLAYER_DIED':
      return `${playerName(ev.playerId)} đã chết (${ev.cause}).`;
    case 'PRINCE_IMMUNITY_TRIGGERED':
      return `${playerName(ev.playerId)} lật bài Hoàng tử thoát treo cổ.`;
    case 'DAY_STARTED':
      return `Bình minh Ngày ${ev.dayNumber} (Chết: ${ev.deadPlayerIds.map(playerName).join(', ') || 'Không ai'}).`;
    case 'VOTE_RESOLVED':
      return ev.lynchedPlayerId
        ? `Biểu quyết treo cổ ${playerName(ev.lynchedPlayerId)}.`
        : ev.isTie
          ? 'Biểu quyết hòa phiếu.'
          : 'Không treo cổ ai.';
    case 'GAME_ENDED':
      return `Kết thúc trận: ${ev.result.summary}`;
  }
}

export function ReplayPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [game, setGame] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    void gameRepository.loadSessionSnapshot(sessionId).then((snap) => {
      setGame(snap);
      setLoading(false);
    });
  }, [sessionId]);

  if (loading) {
    return (
      <PageShell title="Xem lại diễn biến" width="default" backTo="/stats">
        <SurfaceCard>
          <p className="text-sm text-[#A6A198]">Đang tải nhật ký trận đấu...</p>
        </SurfaceCard>
      </PageShell>
    );
  }

  if (!game) {
    return (
      <PageShell title="Xem lại diễn biến" width="default" backTo="/stats">
        <SurfaceCard>
          <p className="text-sm text-[#A6A198]">Không tìm thấy dữ liệu trận đấu này.</p>
        </SurfaceCard>
      </PageShell>
    );
  }

  if (game.phase !== 'GAME_OVER') {
    return (
      <PageShell title="Xem lại diễn biến" width="default" backTo="/play">
        <SurfaceCard className="py-8 text-center">
          <Lock className="mx-auto mb-3 h-7 w-7 text-[#C9A66B]" strokeWidth={1.5} />
          <p className="font-display text-base font-medium text-[#EDE8DF]">
            Replay đang bị khóa
          </p>
          <p className="mt-1 text-xs text-[#A6A198]">
            Thông tin bí mật chỉ được mở khóa sau khi trận đấu kết thúc để bảo toàn luật chơi.
          </p>
        </SurfaceCard>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Nhật ký Replay"
      subtitle={`${game.players.length} người chơi · ${game.result?.endedAtNightOrDay ?? ''}`}
      width="default"
      backTo="/stats"
    >
      <div className="space-y-4">
        <SurfaceCard>
          <div className="mb-3 flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
            <h2 className="font-display text-base font-medium text-[#EDE8DF]">
              Phân vai gốc của ván đấu
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {game.players.map((p) => (
              <Badge
                key={p.id}
                tone={
                  p.actualFaction === 'werewolf'
                    ? 'wolf'
                    : p.actualFaction === 'villager'
                      ? 'villager'
                      : 'third_party'
                }
              >
                {p.name}: {getRoleName(p.originalRoleId)}
              </Badge>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="mb-3 font-display text-base font-medium text-[#EDE8DF]">
            Dòng thời gian đầy đủ
          </h2>
          <div className="space-y-2.5 border-l border-[#EDE8DF]/12 pl-3.5">
            {game.eventLog.map((ev) => (
              <div key={ev.id} className="text-xs leading-relaxed">
                <span className="font-mono-num mr-1.5 font-medium text-[#C9A66B]">
                  [{ev.nightOrDay}]
                </span>
                <span className="text-[#EDE8DF]">{formatEventLine(ev, game)}</span>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>
    </PageShell>
  );
}
