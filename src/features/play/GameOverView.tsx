import { History, Home, RotateCcw, Trophy } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAppStore } from '@/application/stores/useAppStore';
import { resolveGameOverClipKey } from '@/data/narration/offlineAudioManifest';
import { getStoryScenarioById } from '@/data/narration/stories';
import { renderNarrationLine } from '@/data/narration/templates';
import { getRoleById } from '@/data/roles';
import { Badge, Button, RoleGlyph, SurfaceCard } from '@/components/ui';

export function GameOverView() {
  const navigate = useNavigate();
  const game = useAppStore((s) => s.activeGame)!;
  const narrate = useAppStore((s) => s.narrate);
  const startMatchFromSetup = useAppStore((s) => s.startMatchFromSetup);
  const abandonActiveMatch = useAppStore((s) => s.abandonActiveMatch);

  const result = game.result!;
  const activeStory = getStoryScenarioById(game.config.storyId);

  useEffect(() => {
    const line = renderNarrationLine(
      game.config.narrationStyle,
      'GAME_OVER',
      { winnerTitle: result.winners.map((w) => w.title).join(' & ') },
      game.dayNumber,
    );
    narrate(line, {
      offlineClipKey: resolveGameOverClipKey(result.winners.map((w) => w.faction)),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.sessionId]);

  const handlePlayAgainSameGroup = async () => {
    await startMatchFromSetup();
    navigate('/deal');
  };

  return (
    <div className="space-y-4">
      <SurfaceCard className="border-[#C9A66B]/30 px-4 py-6 text-center">
        <Trophy className="mx-auto mb-3 h-9 w-9 text-[#C9A66B]" strokeWidth={1.5} />
        <p className="font-mono-num text-xs font-medium text-[#C9A66B]">
          Trận đấu kết thúc ({result.endedAtNightOrDay})
        </p>
        {activeStory ? (
          <p className="mt-1.5 text-xs text-[#A6A198]">
            <span className="font-medium text-[#EDE8DF]">{activeStory.title}</span> —{' '}
            {activeStory.endingTagline}
          </p>
        ) : null}
        <div className="mt-3 space-y-2.5">
          {result.winners.map((winner, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#EDE8DF]/10 bg-[#212124] p-3.5 text-left"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-medium text-[#EDE8DF]">
                  {winner.title}
                </h2>
                <Badge
                  tone={
                    winner.faction === 'werewolf'
                      ? 'wolf'
                      : winner.faction === 'villager'
                        ? 'villager'
                        : 'third_party'
                  }
                >
                  {winner.faction === 'werewolf'
                    ? 'Phe Ma sói'
                    : winner.faction === 'villager'
                      ? 'Phe Dân làng'
                      : winner.faction === 'lovers'
                        ? 'Cặp đôi'
                        : 'Phe riêng'}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-[#A6A198]">{winner.reason}</p>
            </div>
          ))}
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h3 className="mb-3 font-display text-base font-medium text-[#EDE8DF]">
          Công bố vai trò toàn bộ người chơi
        </h3>
        <div className="space-y-2">
          {game.players.map((p) => {
            const origRole = getRoleById(p.originalRoleId);
            const curRole = getRoleById(p.currentRoleId);
            const changed = p.originalRoleId !== p.currentRoleId;
            return (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#EDE8DF]/8 bg-[#212124] px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <RoleGlyph roleId={p.currentRoleId} faction={p.actualFaction} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#EDE8DF]">{p.name}</p>
                    <p className="truncate text-xs text-[#A6A198]">
                      {changed
                        ? `${origRole?.name ?? p.originalRoleId} -> ${curRole?.name ?? p.currentRoleId}`
                        : curRole?.name ?? p.currentRoleId}
                      {p.loverPartnerId ? ' · Cặp đôi' : ''}
                      {p.inCult ? ' · Giáo phái' : ''}
                    </p>
                  </div>
                </div>
                <Badge tone={p.alive ? 'villager' : 'wolf'}>
                  {p.alive ? 'Sống sót' : `Chết (${p.diedAt ?? ''})`}
                </Badge>
              </div>
            );
          })}
        </div>
      </SurfaceCard>

      <div className="space-y-2.5">
        <Button
          size="lg"
          fullWidth
          onClick={() => navigate(`/replay/${game.sessionId}`)}
        >
          <History className="h-4 w-4" strokeWidth={1.5} />
          Xem lại diễn biến chi tiết (Replay)
        </Button>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            onClick={() => void handlePlayAgainSameGroup()}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
            Chơi lại
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              await abandonActiveMatch();
              navigate('/');
            }}
          >
            <Home className="h-4 w-4" strokeWidth={1.5} />
            Trang chủ
          </Button>
        </div>
      </div>
    </div>
  );
}
