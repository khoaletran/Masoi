import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Moon,
  Play,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAppStore } from '@/application/stores/useAppStore';
import { Button, PageShell, SurfaceCard } from '@/components/ui';

function getPublicPhaseLabel(phase: string, night: number, day: number): string {
  switch (phase) {
    case 'ROLE_REGISTRATION':
      return 'Đang nhập vai bí mật';
    case 'NIGHT_INTRO':
    case 'NIGHT_BLIND_TURN':
      return `Đêm thứ ${night}`;
    case 'DAWN_REVEAL':
    case 'DEATH_REACTION':
    case 'DAY_DISCUSSION':
    case 'DAY_VOTING':
      return `Ngày thứ ${day}`;
    default:
      return 'Đang diễn ra';
  }
}

export function HomePage() {
  const navigate = useNavigate();
  const activeGame = useAppStore((s) => s.activeGame);
  const abandonActiveMatch = useAppStore((s) => s.abandonActiveMatch);

  return (
    <PageShell atmosphere="night" width="default" hideBack>
      <div className="my-auto flex flex-col gap-6 py-4">
        {/* Hero crest & identity */}
        <section className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EDE8DF]/12 bg-[#18181A]">
            <img
              src="/icons/wolfhost-mark.svg"
              alt="WolfHost"
              className="h-11 w-11"
            />
          </div>
          <h1 className="font-display text-4xl font-medium text-[#EDE8DF]">
            WolfHost
          </h1>
          <p className="mt-2 text-base font-medium text-[#C9A66B]">
            6 người, 1 điện thoại, không cần quản trò
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#A6A198]">
            Dùng cho bộ bài vật lý 92 lá (gồm 64 vai trò khác nhau). Chơi offline, hỗ trợ 5–15 người.
          </p>
        </section>

        {/* Active match resume card if present in IndexedDB */}
        {activeGame && activeGame.phase !== 'GAME_OVER' ? (
          <SurfaceCard neutral className="border-[#C9A66B]/30">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#C9A66B]">
                  Trận đấu đang diễn ra
                </p>
                <p className="mt-1 font-display text-lg font-medium text-[#EDE8DF]">
                  <span className="tabular-nums">{activeGame.players.length}</span> người chơi ·{' '}
                  {getPublicPhaseLabel(
                    activeGame.phase,
                    activeGame.nightNumber,
                    activeGame.dayNumber,
                  )}
                </p>
                <p className="mt-1 text-xs text-[#A6A198]">
                  Khôi phục qua màn hình che trung lập để bảo vệ vai trò.
                </p>
              </div>
              <Moon className="h-4 w-4 shrink-0 text-[#C9A66B]" strokeWidth={1.5} />
            </div>
            <div className="mt-4 flex gap-2">
              <Button
                fullWidth
                variant="primary"
                onClick={() => navigate('/play')}
              >
                <Play className="h-4 w-4" strokeWidth={1.5} />
                Tiếp tục trận
              </Button>
              <Button
                variant="secondary"
                aria-label="Hủy trận đang chơi"
                onClick={() => void abandonActiveMatch()}
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </div>
          </SurfaceCard>
        ) : null}

        {/* Primary CTA */}
        <SurfaceCard>
          <Button
            size="lg"
            fullWidth
            onClick={() => navigate('/setup')}
          >
            <span>Tạo ván</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </SurfaceCard>

        {/* Secondary navigation */}
        <nav aria-label="Menu phụ" className="grid grid-cols-3 gap-3">
          <Button
            variant="secondary"
            size="md"
            className="h-auto flex-col gap-1.5 py-3"
            onClick={() => navigate('/roles')}
          >
            <BookOpen className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
            <span className="text-xs">Kho nhân vật</span>
          </Button>
          <Button
            variant="secondary"
            size="md"
            className="h-auto flex-col gap-1.5 py-3"
            onClick={() => navigate('/stats')}
          >
            <BarChart3 className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
            <span className="text-xs">Thống kê</span>
          </Button>
          <Button
            variant="secondary"
            size="md"
            className="h-auto flex-col gap-1.5 py-3"
            onClick={() => navigate('/settings')}
          >
            <Settings className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
            <span className="text-xs">Cài đặt</span>
          </Button>
        </nav>
      </div>
    </PageShell>
  );
}
