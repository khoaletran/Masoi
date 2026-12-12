import { BarChart3, ChevronRight, Clock, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getRoleName } from '@/data/roles';
import {
  gameRepository,
  type RealStatisticsSummary,
} from '@/infrastructure/persistence/gameRepository';
import { Badge, Button, PageShell, SurfaceCard } from '@/components/ui';

export function StatisticsPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<RealStatisticsSummary | null>(null);

  useEffect(() => {
    void gameRepository.getStatisticsSummary().then(setStats);
  }, []);

  const villagerRate =
    stats && stats.totalGames > 0
      ? Math.round((stats.villagerWins / stats.totalGames) * 100)
      : 0;
  const wolfRate =
    stats && stats.totalGames > 0
      ? Math.round((stats.werewolfWins / stats.totalGames) * 100)
      : 0;
  const thirdRate =
    stats && stats.totalGames > 0
      ? Math.round((stats.thirdPartyWins / stats.totalGames) * 100)
      : 0;

  return (
    <PageShell title="Thống kê trận đấu" subtitle="Dữ liệu thực từ lịch sử thiết bị" backTo="/">
      {!stats ? (
        <SurfaceCard>Đang tải thống kê...</SurfaceCard>
      ) : stats.totalGames === 0 ? (
        <SurfaceCard className="text-center py-10 px-5">
          <BarChart3 className="mx-auto mb-3 h-10 w-10 text-[#C9A66B]" />
          <h2 className="font-display text-lg font-bold text-[#EDE6D8]">
            Chưa có ván đấu nào hoàn tất
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#9EA5B3]">
            WolfHost chỉ thống kê từ những ván đã chơi xong thực sự trên thiết bị của bạn — không dùng dữ liệu giả lập sẵn.
          </p>
          <Button className="mt-5" onClick={() => navigate('/setup')}>
            Bắt đầu ván đầu tiên
          </Button>
        </SurfaceCard>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            <SurfaceCard className="text-center p-3">
              <Trophy className="mx-auto mb-1 h-4 w-4 text-[#C9A66B]" />
              <p className="font-display text-xl font-bold">{stats.totalGames}</p>
              <p className="text-[11px] text-[#9EA5B3]">Tổng số trận</p>
            </SurfaceCard>
            <SurfaceCard className="text-center p-3">
              <Clock className="mx-auto mb-1 h-4 w-4 text-[#C9A66B]" />
              <p className="font-display text-xl font-bold">{stats.averageDurationMinutes}p</p>
              <p className="text-[11px] text-[#9EA5B3]">Thời gian TB</p>
            </SurfaceCard>
            <SurfaceCard className="text-center p-3">
              <BarChart3 className="mx-auto mb-1 h-4 w-4 text-[#C9A66B]" />
              <p className="font-display text-xl font-bold">{stats.averageRounds}</p>
              <p className="text-[11px] text-[#9EA5B3]">Vòng TB</p>
            </SurfaceCard>
          </div>

          <SurfaceCard>
            <h2 className="font-display text-base font-bold text-[#EDE6D8] mb-3">
              Tỷ lệ chiến thắng theo phe
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#9dbce6]">Phe Dân làng</span>
                  <span>
                    {stats.villagerWins} trận ({villagerRate}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#141720] overflow-hidden">
                  <div className="h-full bg-[#6989B5]" style={{ width: `${villagerRate}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#e8939a]">Phe Ma sói</span>
                  <span>
                    {stats.werewolfWins} trận ({wolfRate}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#141720] overflow-hidden">
                  <div className="h-full bg-[#A63D46]" style={{ width: `${wolfRate}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#C9A66B]">Phe khác / Độc lập</span>
                  <span>
                    {stats.thirdPartyWins} trận ({thirdRate}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#141720] overflow-hidden">
                  <div className="h-full bg-[#C9A66B]" style={{ width: `${thirdRate}%` }} />
                </div>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="font-display text-base font-bold text-[#EDE6D8] mb-2.5">
              Lịch sử trận gần đây
            </h2>
            <div className="space-y-2">
              {stats.completedSessions.map((session) => (
                <button
                  key={session.sessionId}
                  type="button"
                  onClick={() => navigate(`/replay/${session.sessionId}`)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#C9A66B]/15 bg-[#151821] px-3 py-2.5 text-left hover:border-[#C9A66B]/45 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#EDE6D8]">
                      {session.result?.winners.map((w) => w.title).join(' · ') ?? 'Hoàn tất'}
                    </p>
                    <p className="truncate text-xs text-[#9EA5B3]">
                      {session.playerCount} người ·{' '}
                      {Object.entries(session.publicDeck)
                        .map(([id, qty]) => `${qty}× ${getRoleName(id)}`)
                        .slice(0, 3)
                        .join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge tone="gold">Replay</Badge>
                    <ChevronRight className="h-4 w-4 text-[#9EA5B3]" />
                  </div>
                </button>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}
    </PageShell>
  );
}
