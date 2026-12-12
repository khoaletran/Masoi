import {
  BarChart3,
  BookOpen,
  Moon,
  Play,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAppStore } from '@/application/stores/useAppStore';
import { Badge, Button, PageShell, SurfaceCard } from '@/components/ui';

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
    <PageShell atmosphere="night" hideBack>
      <div className="flex flex-1 flex-col justify-between gap-5 pt-2">
        {/* Hero crest & identity */}
        <section className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C9A66B]/40 bg-[#202531] shadow-xl">
            <img
              src="/icons/wolfhost-mark.svg"
              alt="WolfHost"
              className="h-12 w-12"
            />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#EDE6D8]">
            WolfHost
          </h1>
          <p className="mt-1.5 text-sm text-[#C9A66B]">
            Quản Trò Ma Sói Tự Động Thông Minh
          </p>
          <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-[#9EA5B3]">
            Chơi bài vật lý Ultimate Werewolf 92 lá bằng một chiếc điện thoại duy nhất. Không ai phải ngồi ngoài làm quản trò.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Badge tone="gold">5–15 người (Tối ưu 6 người)</Badge>
            <Badge tone="neutral">Blind Turn Anti-Leak</Badge>
            <Badge tone="neutral">Offline PWA</Badge>
          </div>
        </section>

        {/* Active match resume card if present in IndexedDB */}
        {activeGame && activeGame.phase !== 'GAME_OVER' ? (
          <SurfaceCard neutral className="border-[#C9A66B]/40">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A66B]">
                  Trận đấu chưa hoàn thành
                </p>
                <p className="mt-1 font-display text-base font-bold text-[#EDE6D8]">
                  {activeGame.players.length} người chơi •{' '}
                  {getPublicPhaseLabel(
                    activeGame.phase,
                    activeGame.nightNumber,
                    activeGame.dayNumber,
                  )}
                </p>
                <p className="mt-0.5 text-xs text-[#9EA5B3]">
                  Sẽ khôi phục qua màn hình che trung lập để bảo vệ vai trò.
                </p>
              </div>
              <Moon className="h-5 w-5 shrink-0 text-[#C9A66B]" />
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                fullWidth
                variant="primary"
                onClick={() => navigate('/play')}
              >
                <Play className="h-4 w-4" />
                Tiếp tục trận
              </Button>
              <Button
                variant="secondary"
                aria-label="Hủy trận đang chơi"
                onClick={() => void abandonActiveMatch()}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </SurfaceCard>
        ) : null}

        {/* Primary CTA */}
        <SurfaceCard>
          <div className="space-y-3">
            <Button
              size="lg"
              fullWidth
              onClick={() => navigate('/setup')}
            >
              <Sparkles className="h-5 w-5" />
              Tạo trận đấu mới
            </Button>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs text-[#9EA5B3]">
              <div className="rounded-xl bg-[#161922] p-2.5 border border-[#C9A66B]/10">
                <ShieldCheck className="mx-auto mb-1 h-4 w-4 text-[#C9A66B]" />
                <span>Che vai trò</span>
              </div>
              <div className="rounded-xl bg-[#161922] p-2.5 border border-[#C9A66B]/10">
                <Moon className="mx-auto mb-1 h-4 w-4 text-[#C9A66B]" />
                <span>64 lá Ultimate</span>
              </div>
              <div className="rounded-xl bg-[#161922] p-2.5 border border-[#C9A66B]/10">
                <Play className="mx-auto mb-1 h-4 w-4 text-[#C9A66B]" />
                <span>Giọng đọc Việt</span>
              </div>
            </div>
          </div>
        </SurfaceCard>

        {/* Secondary navigation */}
        <nav aria-label="Menu phụ" className="grid grid-cols-3 gap-2.5">
          <Button
            variant="secondary"
            size="md"
            className="flex-col py-3 h-auto gap-1"
            onClick={() => navigate('/roles')}
          >
            <BookOpen className="h-4 w-4 text-[#C9A66B]" />
            <span className="text-xs">Kho nhân vật</span>
          </Button>
          <Button
            variant="secondary"
            size="md"
            className="flex-col py-3 h-auto gap-1"
            onClick={() => navigate('/stats')}
          >
            <BarChart3 className="h-4 w-4 text-[#C9A66B]" />
            <span className="text-xs">Thống kê</span>
          </Button>
          <Button
            variant="secondary"
            size="md"
            className="flex-col py-3 h-auto gap-1"
            onClick={() => navigate('/settings')}
          >
            <Settings className="h-4 w-4 text-[#C9A66B]" />
            <span className="text-xs">Cài đặt</span>
          </Button>
        </nav>
      </div>
    </PageShell>
  );
}
