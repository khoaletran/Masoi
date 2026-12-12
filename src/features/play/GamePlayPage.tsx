import { LogOut, Moon, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAppStore } from '@/application/stores/useAppStore';
import { renderNarrationLine } from '@/data/narration/templates';
import { useNavigationGuard } from '@/hooks/useNavigationGuard';
import { useWakeLock } from '@/hooks/useWakeLock';
import { Button, Modal, PageShell, SurfaceCard } from '@/components/ui';
import { BlindTurnView } from '@/features/blind-turn/BlindTurnView';
import {
  DawnRevealView,
  DayDiscussionView,
  DayVotingView,
  DeathReactionView,
} from '@/features/day/DawnAndDayViews';
import { SecretRoleInputView } from '@/features/role-registration/SecretRoleInputView';
import { GameOverView } from './GameOverView';

export function GamePlayPage() {
  const navigate = useNavigate();
  const game = useAppStore((s) => s.activeGame);
  const acknowledgeRecoveryCurtain = useAppStore((s) => s.acknowledgeRecoveryCurtain);
  const beginNight = useAppStore((s) => s.beginNight);
  const abandonActiveMatch = useAppStore((s) => s.abandonActiveMatch);
  const narrate = useAppStore((s) => s.narrate);

  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  const isMatchActive = Boolean(game && game.phase !== 'GAME_OVER');
  useWakeLock(isMatchActive);
  useNavigationGuard(isMatchActive);

  useEffect(() => {
    if (game?.phase === 'NIGHT_INTRO' && !game.requiresRecoveryCurtain) {
      const line = renderNarrationLine(
        game.config.narrationStyle,
        'NIGHT_FALL',
        { nightNumber: game.nightNumber },
        game.nightNumber,
      );
      narrate(line);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game?.phase, game?.nightNumber, game?.requiresRecoveryCurtain]);

  if (!game) {
    return (
      <PageShell title="Phòng điều phối" backTo="/">
        <SurfaceCard className="text-center py-8">
          <p className="text-sm text-[#9EA5B3]">Không có trận đấu nào đang hoạt động.</p>
          <Button className="mt-4" fullWidth onClick={() => navigate('/setup')}>
            Tạo trận đấu mới
          </Button>
        </SurfaceCard>
      </PageShell>
    );
  }

  // Neutral Recovery Curtain after reload or resume
  if (game.requiresRecoveryCurtain && game.phase !== 'GAME_OVER') {
    const activeTurnName =
      game.phase === 'NIGHT_BLIND_TURN' && game.nightRoundState
        ? game.players.find(
            (p) =>
              p.id ===
              game.nightRoundState!.turnOrder[game.nightRoundState!.currentTurnIndex],
          )?.name
        : game.phase === 'ROLE_REGISTRATION'
          ? game.players[game.registration.currentPlayerIndex]?.name
          : null;

    return (
      <PageShell atmosphere="neutral" hideBack>
        <div className="flex flex-1 flex-col justify-center">
          <SurfaceCard neutral className="text-center py-8 px-5">
            <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-[#C9A66B]" />
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
              Khôi phục trạng thái trận đấu
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#EDE6D8]">
              Màn hình trung lập bảo mật
            </h1>
            <p className="mt-2 text-sm text-[#9EA5B3]">
              Trận đấu đã được khôi phục an toàn tại{' '}
              <strong className="text-[#EDE6D8]">
                {game.phase.startsWith('NIGHT')
                  ? `Đêm ${game.nightNumber}`
                  : game.dayNumber > 0
                    ? `Ngày ${game.dayNumber}`
                    : 'Nhập vai'}
              </strong>
              {activeTurnName ? ` — Lượt kế tiếp của ${activeTurnName}` : ''}.
            </p>
            <Button
              size="lg"
              fullWidth
              className="mt-6"
              onClick={acknowledgeRecoveryCurtain}
            >
              Xác nhận tiếp tục trận đấu
            </Button>
          </SurfaceCard>
        </div>
      </PageShell>
    );
  }

  const isDawnOrDay =
    game.phase === 'DAWN_REVEAL' ||
    game.phase === 'DAY_DISCUSSION' ||
    game.phase === 'DAY_VOTING' ||
    game.phase === 'GAME_OVER';
  const isNeutralPhase =
    game.phase === 'ROLE_REGISTRATION' ||
    game.phase === 'NIGHT_BLIND_TURN' ||
    game.phase === 'DEATH_REACTION';

  const atmosphere = isNeutralPhase ? 'neutral' : isDawnOrDay ? 'dawn' : 'night';

  const headerTitle =
    game.phase === 'ROLE_REGISTRATION'
      ? 'Nhập vai bí mật'
      : game.phase === 'GAME_OVER'
        ? 'Kết thúc trận đấu'
        : game.phase.startsWith('NIGHT')
          ? `Đêm thứ ${game.nightNumber}`
          : `Ngày thứ ${game.dayNumber}`;

  return (
    <PageShell
      title={headerTitle}
      subtitle={`${game.players.filter((p) => p.alive).length}/${game.players.length} người còn sống`}
      atmosphere={atmosphere}
      hideBack
      headerRight={
        game.phase !== 'GAME_OVER' ? (
          <button
            type="button"
            onClick={() => setConfirmExitOpen(true)}
            aria-label="Thoát trận"
            className="rounded-xl border border-[#C9A66B]/20 bg-[#202531] p-2 text-[#9EA5B3] hover:text-[#EDE6D8] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        ) : null
      }
    >
      {game.phase === 'ROLE_REGISTRATION' ? <SecretRoleInputView /> : null}

      {game.phase === 'NIGHT_INTRO' ? (
        <div className="flex flex-1 flex-col justify-center">
          <SurfaceCard className="text-center py-8 px-5">
            <Moon className="mx-auto mb-3 h-10 w-10 text-[#C9A66B]" />
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
              Đêm thứ {game.nightNumber}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#EDE6D8]">
              Màn đêm buông xuống
            </h2>
            <p className="mt-2 text-sm text-[#9EA5B3]">
              Tất cả người chơi nhắm mắt. Hệ thống sẽ lần lượt gọi từng người qua{' '}
              <strong className="text-[#EDE6D8]">{game.plannedNightRounds.length} vòng</strong> lượt ẩn danh.
            </p>
            <Button size="lg" fullWidth className="mt-6" onClick={() => void beginNight()}>
              Bắt đầu vòng hành động đêm
            </Button>
          </SurfaceCard>
        </div>
      ) : null}

      {game.phase === 'NIGHT_BLIND_TURN' ? <BlindTurnView /> : null}
      {game.phase === 'DAWN_REVEAL' ? <DawnRevealView /> : null}
      {game.phase === 'DEATH_REACTION' ? <DeathReactionView /> : null}
      {game.phase === 'DAY_DISCUSSION' ? <DayDiscussionView /> : null}
      {game.phase === 'DAY_VOTING' ? <DayVotingView /> : null}
      {game.phase === 'GAME_OVER' ? <GameOverView /> : null}

      <Modal
        open={confirmExitOpen}
        title="Hủy trận đấu hiện tại?"
        onClose={() => setConfirmExitOpen(false)}
      >
        <p className="text-sm text-[#D6D9E0]">
          Nếu thoát ngay bây giờ, trận đấu đang chơi sẽ được đánh dấu tạm dừng/hủy bỏ và trở về trang chủ.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Button variant="secondary" onClick={() => setConfirmExitOpen(false)}>
            Ở lại trận
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              setConfirmExitOpen(false);
              await abandonActiveMatch();
              navigate('/');
            }}
          >
            Thoát về trang chủ
          </Button>
        </div>
      </Modal>
    </PageShell>
  );
}
