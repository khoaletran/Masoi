import { LogOut, Moon, ShieldAlert, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAppStore } from '@/application/stores/useAppStore';
import { resolveNightFallClipKey } from '@/data/narration/offlineAudioManifest';
import { getStoryScenarioById } from '@/data/narration/stories';
import { renderNarrationLine } from '@/data/narration/templates';
import { useNavigationGuard } from '@/hooks/useNavigationGuard';
import { useWakeLock } from '@/hooks/useWakeLock';
import { audioEngine } from '@/infrastructure/audio/audioEngine';
import { Badge, Button, Modal, PageShell, SurfaceCard } from '@/components/ui';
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
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  const activeStory = getStoryScenarioById(game?.config.storyId);
  const isMatchActive = Boolean(game && game.phase !== 'GAME_OVER');
  useWakeLock(isMatchActive);
  useNavigationGuard(isMatchActive);

  const gamePhase = game?.phase;
  const requiresRecoveryCurtain = game?.requiresRecoveryCurtain;
  const gameEnableAudio = game?.config.enableAudio;

  useEffect(() => {
    if (!gamePhase || requiresRecoveryCurtain || !settings.enableAudio || !gameEnableAudio) {
      audioEngine.stopAmbient();
      return;
    }
    if (gamePhase === 'NIGHT_INTRO' || gamePhase === 'NIGHT_BLIND_TURN') {
      audioEngine.startAmbience('night');
    } else if (
      gamePhase === 'DAWN_REVEAL' ||
      gamePhase === 'DEATH_REACTION' ||
      gamePhase === 'DAY_DISCUSSION' ||
      gamePhase === 'DAY_VOTING'
    ) {
      audioEngine.startAmbience('day');
    } else {
      audioEngine.stopAmbient();
    }
  }, [gamePhase, requiresRecoveryCurtain, gameEnableAudio, settings.enableAudio]);

  useEffect(() => {
    return () => {
      audioEngine.stopAmbient();
    };
  }, []);

  useEffect(() => {
    if (game?.phase === 'NIGHT_INTRO' && !game.requiresRecoveryCurtain) {
      const nightFallLine = renderNarrationLine(
        game.config.narrationStyle,
        'NIGHT_FALL',
        { nightNumber: game.nightNumber },
        game.nightNumber,
      );
      const line =
        game.nightNumber === 1 && activeStory
          ? `${activeStory.openingNarration} ${nightFallLine}`
          : nightFallLine;
      narrate(line, { offlineClipKey: resolveNightFallClipKey(game.nightNumber) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game?.phase, game?.nightNumber, game?.requiresRecoveryCurtain]);

  if (!game) {
    return (
      <PageShell title="Phòng điều phối" width="default" backTo="/">
        <SurfaceCard className="py-8 text-center">
          <p className="text-sm text-[#A6A198]">Không có trận đấu nào đang hoạt động.</p>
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
      <PageShell atmosphere="neutral" width="narrow" hideBack>
        <div className="flex flex-1 flex-col justify-center">
          <SurfaceCard neutral className="px-5 py-8 text-center">
            <ShieldAlert className="mx-auto mb-3 h-9 w-9 text-[#C9A66B]" strokeWidth={1.5} />
            <p className="text-xs font-medium text-[#C9A66B]">
              Khôi phục trạng thái trận đấu
            </p>
            <h1 className="mt-2 font-display text-2xl font-medium text-[#EDE8DF]">
              Màn hình trung lập bảo mật
            </h1>
            <p className="mt-2 text-sm text-[#A6A198]">
              Trận đấu đã được khôi phục an toàn tại{' '}
              <span className="font-medium text-[#EDE8DF]">
                {game.phase.startsWith('NIGHT')
                  ? `Đêm ${game.nightNumber}`
                  : game.dayNumber > 0
                    ? `Ngày ${game.dayNumber}`
                    : 'Nhập vai'}
              </span>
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

  const headerSubtitle =
    game.phase === 'ROLE_REGISTRATION'
      ? `Người ${Math.min(game.registration.currentPlayerIndex + 1, game.players.length)}/${game.players.length}`
      : `${game.players.filter((p) => p.alive).length}/${game.players.length} người còn sống`;

  return (
    <PageShell
      title={headerTitle}
      subtitle={headerSubtitle}
      atmosphere={atmosphere}
      width="default"
      hideBack
      headerRight={
        game.phase !== 'GAME_OVER' ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void updateSettings({ enableAudio: !settings.enableAudio })}
              aria-label={settings.enableAudio ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              title={settings.enableAudio ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EDE8DF]/10 bg-[#18181A] text-[#C9A66B] transition-colors duration-150 hover:text-[#EDE8DF] cursor-pointer"
            >
              {settings.enableAudio ? (
                <Volume2 className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <VolumeX className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
              )}
            </button>
            <button
              type="button"
              onClick={() => setConfirmExitOpen(true)}
              aria-label="Thoát trận"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EDE8DF]/10 bg-[#18181A] text-[#A6A198] transition-colors duration-150 hover:text-[#EDE8DF] cursor-pointer"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        ) : null
      }
    >
      {game.phase === 'ROLE_REGISTRATION' ? <SecretRoleInputView /> : null}

      {game.phase === 'NIGHT_INTRO' ? (
        <div className="flex flex-1 flex-col justify-center">
          <SurfaceCard className="px-5 py-8 text-center">
            <Moon className="mx-auto mb-3 h-9 w-9 text-[#C9A66B]" strokeWidth={1.5} />
            <p className="font-mono-num text-xs font-medium text-[#C9A66B]">
              Đêm thứ {game.nightNumber}
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium text-[#EDE8DF]">
              Màn đêm buông xuống
            </h2>
            {activeStory ? (
              <div className="mt-4 rounded-xl border border-[#C9A66B]/20 bg-[#141416]/80 px-4 py-3 text-left">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#C9A66B]">{activeStory.title}</span>
                  <Badge tone="gold">{activeStory.genreLabel}</Badge>
                </div>
                <p className="text-xs italic leading-relaxed text-[#EDE8DF]/90">
                  {game.nightNumber === 1
                    ? activeStory.openingNarration
                    : activeStory.nightHooks[
                        (game.nightNumber - 2) % activeStory.nightHooks.length
                      ]}
                </p>
              </div>
            ) : null}
            <p className="mt-3 text-sm text-[#A6A198]">
              Tất cả người chơi nhắm mắt. Hệ thống sẽ lần lượt gọi từng người qua{' '}
              <span className="font-mono-num font-medium text-[#EDE8DF]">
                {game.plannedNightRounds.length} vòng
              </span>{' '}
              lượt ẩn danh.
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
        <p className="text-sm text-[#A6A198]">
          Nếu thoát ngay bây giờ, trận đấu đang chơi sẽ được đánh dấu tạm dừng và trở về trang chủ.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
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
