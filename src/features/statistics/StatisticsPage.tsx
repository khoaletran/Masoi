import { BarChart3, ChevronRight } from 'lucide-react';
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
    <PageShell
      title="Thống kê trận đấu"
      subtitle="Dữ liệu thực từ lịch sử thiết bị"
      width="default"
      backTo="/"
    >
      {!stats ? (
        <SurfaceCard>
          <p className="text-sm text-[#A6A198]">Đang tải thống kê...</p>
        </SurfaceCard>
      ) : stats.totalGames === 0 ? (
        <div className="my-auto py-4">
          <SurfaceCard className="px-6 py-10 text-center">
            <BarChart3 className="mx-auto mb-3 h-8 w-8 text-[#C9A66B]" strokeWidth={1.5} />
            <h2 className="font-display text-lg font-medium text-[#EDE8DF]">
              Chưa có ván đấu nào hoàn tất
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[#A6A198]">
              WolfHost chỉ thống kê từ những ván đã chơi xong trên thiết bị này, không dùng dữ liệu giả lập.
            </p>
            <Button className="mt-5" onClick={() => navigate('/setup')}>
              Bắt đầu ván đầu tiên
            </Button>
          </SurfaceCard>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <SurfaceCard className="p-4 text-center">
              <p className="font-mono-num text-2xl sm:text-3xl font-medium text-[#EDE8DF]">
                {stats.totalGames}
              </p>
              <p className="mt-1 text-xs text-[#A6A198]">Tổng số trận</p>
            </SurfaceCard>
            <SurfaceCard className="p-4 text-center">
              <p className="font-mono-num text-2xl sm:text-3xl font-medium text-[#EDE8DF]">
                {stats.averageDurationMinutes}p
              </p>
              <p className="mt-1 text-xs text-[#A6A198]">Thời gian TB</p>
            </SurfaceCard>
            <SurfaceCard className="p-4 text-center">
              <p className="font-mono-num text-2xl sm:text-3xl font-medium text-[#EDE8DF]">
                {stats.averageRounds}
              </p>
              <p className="mt-1 text-xs text-[#A6A198]">Vòng TB</p>
            </SurfaceCard>
          </div>

          <SurfaceCard>
            <h2 className="mb-3 font-display text-base font-medium text-[#EDE8DF]">
              Tỷ lệ chiến thắng theo phe
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <div className="mb-1.5 flex justify-between">
                  <span className="text-[#9DBBE3]">Phe Dân làng</span>
                  <span className="font-mono-num text-[#EDE8DF]">
                    {stats.villagerWins} trận ({villagerRate}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#212124]">
                  <div className="h-full bg-[#6384B0]" style={{ width: `${villagerRate}%` }} />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between">
                  <span className="text-[#E59AA0]">Phe Ma sói</span>
                  <span className="font-mono-num text-[#EDE8DF]">
                    {stats.werewolfWins} trận ({wolfRate}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#212124]">
                  <div className="h-full bg-[#B54952]" style={{ width: `${wolfRate}%` }} />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between">
                  <span className="text-[#D8B982]">Phe khác / Độc lập</span>
                  <span className="font-mono-num text-[#EDE8DF]">
                    {stats.thirdPartyWins} trận ({thirdRate}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#212124]">
                  <div className="h-full bg-[#C9A66B]" style={{ width: `${thirdRate}%` }} />
                </div>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="mb-3 font-display text-base font-medium text-[#EDE8DF]">
              Lịch sử trận gần đây
            </h2>
            <div className="space-y-2">
              {stats.completedSessions.map((session) => (
                <button
                  key={session.sessionId}
                  type="button"
                  onClick={() => navigate(`/replay/${session.sessionId}`)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#EDE8DF]/8 bg-[#212124] px-3 py-2.5 text-left transition-colors duration-150 hover:bg-[#2A2A2E] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#EDE8DF]">
                      {session.result?.winners.map((w) => w.title).join(' · ') ?? 'Hoàn tất'}
                    </p>
                    <p className="truncate text-xs text-[#A6A198]">
                      <span className="tabular-nums">{session.playerCount}</span> người ·{' '}
                      {Object.entries(session.publicDeck)
                        .map(([id, qty]) => `${qty}× ${getRoleName(id)}`)
                        .slice(0, 3)
                        .join(', ')}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge tone="gold">Replay</Badge>
                    <ChevronRight className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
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
