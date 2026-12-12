import {
  Check,
  Gavel,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Skull,
  Sun,
  Swords,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/application/stores/useAppStore';
import { renderNarrationLine } from '@/data/narration/templates';
import { getRoleById } from '@/data/roles';
import { buildDeathReactionPrompt } from '@/domain/blind-turn';
import {
  getEligibleDayVoters,
  getEligibleLynchCandidates,
  shouldForcePerPlayerDayVoting,
  validateBallotChoice,
} from '@/domain/voting';
import { Badge, Button, PrivacyCurtain, SurfaceCard } from '@/components/ui';

export function DawnRevealView() {
  const game = useAppStore((s) => s.activeGame)!;
  const proceedFromDawn = useAppStore((s) => s.proceedFromDawn);
  const narrate = useAppStore((s) => s.narrate);

  const deadPlayers = game.dawnDeadPlayerIds
    .map((id) => game.players.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const silencedPlayers = game.players.filter(
    (p) => p.alive && p.silencedForDay === game.dayNumber,
  );
  const banishedPlayers = game.players.filter(
    (p) => p.alive && p.banishedForDay === game.dayNumber,
  );

  useEffect(() => {
    const key =
      deadPlayers.length === 0
        ? 'DAWN_PEACEFUL'
        : deadPlayers.length === 1
          ? 'DAWN_SINGLE_DEATH'
          : 'DAWN_MULTI_DEATH';
    const line = renderNarrationLine(
      game.config.narrationStyle,
      key,
      {
        dayNumber: game.dayNumber,
        deadNames: deadPlayers.map((p) => p.name),
      },
      game.dayNumber,
    );
    narrate(line);
    // Narrate only once upon entering dawn for this day
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.dayNumber]);

  return (
    <div className="space-y-4">
      <SurfaceCard className="text-center py-6">
        <Sun className="mx-auto mb-2 h-9 w-9 text-[#C9A66B]" />
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
          Bình minh ngày thứ {game.dayNumber}
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#EDE6D8]">
          {deadPlayers.length === 0 ? 'Một đêm bình yên' : `${deadPlayers.length} người đã ra đi`}
        </h2>

        {deadPlayers.length > 0 ? (
          <div className="mt-4 space-y-2 text-left">
            {deadPlayers.map((p) => {
              const role = game.config.revealRoleOnDeath
                ? getRoleById(p.currentRoleId)
                : undefined;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-[#A63D46]/40 bg-[#A63D46]/15 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <Skull className="h-4 w-4 text-[#e8939a]" />
                    <span className="font-semibold text-[#EDE6D8]">{p.name}</span>
                  </div>
                  <Badge tone="wolf">{role ? role.name : 'Vai trò bí mật'}</Badge>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 text-sm text-[#9EA5B3]">
            Không có nạn nhân nào thiệt mạng trong đêm qua.
          </p>
        )}

        {silencedPlayers.length > 0 || banishedPlayers.length > 0 ? (
          <div className="mt-4 space-y-2 border-t border-[#C9A66B]/15 pt-3 text-left text-xs">
            {silencedPlayers.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-[#e4c48a]">
                <VolumeX className="h-4 w-4 shrink-0" />
                <span>
                  <strong>{p.name}</strong> bị phù phép im lặng hôm nay (chỉ được bỏ phiếu).
                </span>
              </div>
            ))}
            {banishedPlayers.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-[#e4c48a]">
                <Gavel className="h-4 w-4 shrink-0" />
                <span>
                  <strong>{p.name}</strong> bị trục xuất khỏi làng hôm nay (không họp & không bỏ phiếu).
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </SurfaceCard>

      <Button size="lg" fullWidth onClick={() => void proceedFromDawn()}>
        Tiếp tục ban ngày
      </Button>
    </div>
  );
}

export function DeathReactionView() {
  const game = useAppStore((s) => s.activeGame)!;
  const reactionUiStep = useAppStore((s) => s.reactionUiStep);
  const revealDeathReaction = useAppStore((s) => s.revealDeathReaction);
  const submitDeathReactionAction = useAppStore((s) => s.submitDeathReactionAction);

  const reaction = game.pendingDeathReactions[game.currentReactionIndex]!;
  const prompt = buildDeathReactionPrompt(
    game,
    reaction.playerId,
    reaction.isActualHunter,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSelectedId(null);
    setSubmitting(false);
  }, [reaction.id]);

  if (reactionUiStep === 'HANDOFF') {
    return (
      <SurfaceCard neutral className="text-center py-8 px-5">
        <Swords className="mx-auto mb-3 h-8 w-8 text-[#C9A66B]" />
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
          Xác nhận rời cuộc chơi
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-[#EDE6D8]">
          {prompt.playerName}
        </h2>
        <p className="mt-2 text-sm text-[#9EA5B3]">
          Vui lòng cầm máy riêng tư để hoàn tất thủ tục rời trận.
        </p>
        <Button size="lg" fullWidth className="mt-6" onClick={revealDeathReaction}>
          Tôi là {prompt.playerName} — Mở màn hình
        </Button>
      </SurfaceCard>
    );
  }

  return (
    <PrivacyCurtain>
      <SurfaceCard neutral className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
          {prompt.playerName}
        </p>
        <h2 className="font-display text-xl font-bold text-[#EDE6D8]">{prompt.heading}</h2>
        <p className="text-xs leading-relaxed text-[#D6D9E0]">{prompt.instruction}</p>

        <div className="grid grid-cols-2 gap-2">
          {prompt.options.map((opt) => {
            const active = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedId((prev) => (prev === opt.id ? null : opt.id))}
                className={`min-h-[46px] rounded-xl border px-3 py-2 text-left text-xs font-semibold cursor-pointer ${
                  active
                    ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218]'
                    : 'border-[#C9A66B]/20 bg-[#151821] text-[#EDE6D8]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <Button
            size="lg"
            fullWidth
            disabled={!selectedId || submitting}
            onClick={async () => {
              setSubmitting(true);
              await submitDeathReactionAction(prompt.playerId, selectedId);
            }}
          >
            Xác nhận lựa chọn
          </Button>
          <Button
            variant="secondary"
            fullWidth
            disabled={submitting}
            onClick={async () => {
              setSubmitting(true);
              await submitDeathReactionAction(prompt.playerId, null);
            }}
          >
            {prompt.skipLabel}
          </Button>
        </div>
      </SurfaceCard>
    </PrivacyCurtain>
  );
}

export function DayDiscussionView() {
  const game = useAppStore((s) => s.activeGame)!;
  const openDayVoting = useAppStore((s) => s.openDayVoting);
  const narrate = useAppStore((s) => s.narrate);

  const [secondsLeft, setSecondsLeft] = useState(game.config.discussionDurationSeconds);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setSecondsLeft(game.config.discussionDurationSeconds);
    const line = renderNarrationLine(
      game.config.narrationStyle,
      'DISCUSSION_START',
      { dayNumber: game.dayNumber },
      game.dayNumber,
    );
    narrate(line);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.dayNumber]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [paused]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="space-y-4">
      <SurfaceCard className="text-center">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
          <MessageSquare className="h-4 w-4" />
          <span>Thảo luận ngày thứ {game.dayNumber}</span>
        </div>
        <div className="mt-2 font-display text-4xl font-bold tabular-nums text-[#EDE6D8]">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
        {game.troublemakerTriggeredForDay === game.dayNumber ? (
          <Badge tone="gold" className="mt-2">
            Kẻ phá rối kích hoạt: Hôm nay có 2 lượt treo cổ!
          </Badge>
        ) : null}

        <div className="mt-4 flex justify-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? 'Tiếp tục' : 'Tạm dừng'}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSecondsLeft((s) => s + 60)}
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm 1 phút
          </Button>
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h3 className="font-display text-sm font-bold text-[#EDE6D8] mb-2.5">
          Tình trạng ngôi làng
        </h3>
        <div className="space-y-1.5">
          {game.players.map((p) => {
            const isSilenced = p.alive && p.silencedForDay === game.dayNumber;
            const isBanished = p.alive && p.banishedForDay === game.dayNumber;
            return (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-[#C9A66B]/15 bg-[#151821] px-3 py-2 text-sm"
              >
                <span className={p.alive ? 'text-[#EDE6D8] font-medium' : 'text-[#777e8d] line-through'}>
                  #{p.seatIndex + 1} {p.name}
                </span>
                <div className="flex items-center gap-1.5">
                  {isSilenced ? <Badge tone="third_party">Bị câm</Badge> : null}
                  {isBanished ? <Badge tone="third_party">Rời làng</Badge> : null}
                  <Badge tone={p.alive ? 'villager' : 'wolf'}>
                    {p.alive ? 'Còn sống' : 'Đã chết'}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </SurfaceCard>

      <Button size="lg" fullWidth onClick={() => void openDayVoting()}>
        <Gavel className="h-5 w-5" />
        Chuyển sang biểu quyết treo cổ
      </Button>
    </div>
  );
}

export function DayVotingView() {
  const game = useAppStore((s) => s.activeGame)!;
  const resolveQuickVote = useAppStore((s) => s.resolveQuickVote);
  const resolveAccurateVote = useAppStore((s) => s.resolveAccurateVote);
  const narrate = useAppStore((s) => s.narrate);

  const voting = game.dayVoting!;
  const forceDetailed = shouldForcePerPlayerDayVoting(game.publicDeck, game.players);
  const useAccurateMode = game.config.dayVotingMode === 'accurate' || forceDetailed;

  const voters = getEligibleDayVoters(game.players, game.dayNumber);
  const candidates = getEligibleLynchCandidates(
    game.players,
    game.dayNumber,
    voting.revoteCandidateIds,
  );

  // Quick mode state
  const [quickTargetId, setQuickTargetId] = useState<string | null>(null);

  // Accurate mode pass-the-phone ballot state
  const [voterIdx, setVoterIdx] = useState(0);
  const [voterStep, setVoterStep] = useState<'HANDOFF' | 'VOTE'>('HANDOFF');
  const [ballots, setBallots] = useState<Record<string, string | null>>({});
  const [selectedVote, setSelectedVote] = useState<string | null>(null);

  useEffect(() => {
    setQuickTargetId(null);
    setVoterIdx(0);
    setVoterStep('HANDOFF');
    setBallots({});
    setSelectedVote(null);
    const line = renderNarrationLine(
      game.config.narrationStyle,
      'VOTING_START',
      { dayNumber: game.dayNumber },
      voting.lynchAttemptNumber,
    );
    narrate(line);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.dayNumber, voting.lynchAttemptNumber, voting.revoteCandidateIds]);

  if (!useAccurateMode) {
    return (
      <div className="space-y-4">
        <SurfaceCard>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display text-lg font-bold text-[#EDE6D8]">
              Biểu quyết nhanh (Giơ tay)
            </h2>
            <Badge tone="gold">
              Lượt {voting.lynchAttemptNumber}/{voting.lynchAttemptsAllowed}
            </Badge>
          </div>
          {voting.lastLynchOutcomeMessage ? (
            <div className="mb-3 rounded-xl border border-[#C9A66B]/30 bg-[#C9A66B]/10 p-2.5 text-xs text-[#e4c48a]">
              {voting.lastLynchOutcomeMessage}
            </div>
          ) : null}
          <p className="mb-3 text-xs text-[#9EA5B3]">
            Mọi người biểu quyết giơ tay ngoài đời, sau đó chọn người nhận nhiều phiếu nhất để xử lý.
          </p>

          <div className="grid grid-cols-2 gap-2">
            {candidates.map((c) => {
              const active = quickTargetId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setQuickTargetId((prev) => (prev === c.id ? null : c.id))}
                  className={`min-h-[48px] rounded-xl border px-3 py-2 text-left text-sm font-semibold cursor-pointer ${
                    active
                      ? 'border-[#A63D46] bg-[#A63D46]/25 text-[#EDE6D8]'
                      : 'border-[#C9A66B]/20 bg-[#151821] text-[#EDE6D8]'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </SurfaceCard>

        <Button
          size="lg"
          variant="danger"
          fullWidth
          disabled={!quickTargetId}
          onClick={() => void resolveQuickVote(quickTargetId)}
        >
          <Gavel className="h-5 w-5" />
          Xác nhận treo cổ người đã chọn
        </Button>

        <Button
          size="md"
          variant="secondary"
          fullWidth
          onClick={() => void resolveQuickVote(null)}
        >
          Không treo cổ ai hôm nay
        </Button>
      </div>
    );
  }

  // Accurate per-player secret ballot mode
  const currentVoter = voters[voterIdx];
  if (!currentVoter) {
    return (
      <SurfaceCard>
        <p className="text-center text-sm">Đang tổng hợp phiếu biểu quyết...</p>
      </SurfaceCard>
    );
  }

  const submitSingleBallot = async (targetId: string | null) => {
    const validated = validateBallotChoice(currentVoter, targetId, candidates);
    const updatedBallots = { ...ballots, [currentVoter.id]: validated.normalizedTargetId };
    if (voterIdx + 1 < voters.length) {
      setBallots(updatedBallots);
      setVoterIdx((i) => i + 1);
      setSelectedVote(null);
      setVoterStep('HANDOFF');
    } else {
      await resolveAccurateVote(updatedBallots);
    }
  };

  if (voterStep === 'HANDOFF') {
    return (
      <div className="space-y-4">
        {voting.lastLynchOutcomeMessage ? (
          <SurfaceCard className="border-[#C9A66B]/40 text-xs text-[#e4c48a]">
            {voting.lastLynchOutcomeMessage}
          </SurfaceCard>
        ) : null}

        <SurfaceCard neutral className="text-center py-8 px-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
            Bỏ phiếu chính xác ({voterIdx + 1}/{voters.length})
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#EDE6D8]">
            {currentVoter.name}
          </h2>
          {forceDetailed ? (
            <p className="mt-2 text-xs text-[#9EA5B3]">
              Bộ bài có kỹ năng ảnh hưởng biểu quyết nên hệ thống ghi nhận kín từng phiếu.
            </p>
          ) : null}
          <Button
            size="lg"
            fullWidth
            className="mt-6"
            onClick={() => {
              // Pre-enforce Idiot / Pacifist cues cleanly for the current voter
              if (currentVoter.currentRoleId === 'idiot' && candidates[0]) {
                const firstOther = candidates.find((c) => c.id !== currentVoter.id) ?? candidates[0];
                setSelectedVote(firstOther.id);
              } else {
                setSelectedVote(null);
              }
              setVoterStep('VOTE');
            }}
          >
            Tôi là {currentVoter.name} — Bỏ phiếu
          </Button>
        </SurfaceCard>
      </div>
    );
  }

  const isPacifist = currentVoter.currentRoleId === 'pacifist';
  const isIdiot = currentVoter.currentRoleId === 'idiot';

  return (
    <PrivacyCurtain label="Phiếu biểu quyết đang được che">
      <SurfaceCard neutral className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
            Phiếu kín • {currentVoter.name}
          </p>
          <h2 className="mt-1 font-display text-lg font-bold text-[#EDE6D8]">
            Chọn người bạn muốn treo cổ
          </h2>
          {isPacifist ? (
            <p className="mt-1 text-xs text-[#e4c48a]">
              Bạn là Người yêu hòa bình — lá phiếu của bạn luôn là tha sống (Bỏ qua).
            </p>
          ) : isIdiot ? (
            <p className="mt-1 text-xs text-[#e4c48a]">
              Bạn là Thằng ngốc — bạn bắt buộc phải bỏ phiếu treo cổ một người chơi.
            </p>
          ) : null}
        </div>

        {!isPacifist ? (
          <div className="grid grid-cols-2 gap-2">
            {candidates.map((c) => {
              const active = selectedVote === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedVote((prev) => (prev === c.id ? null : c.id))}
                  className={`min-h-[46px] rounded-xl border px-3 py-2 text-left text-sm font-semibold cursor-pointer ${
                    active
                      ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218]'
                      : 'border-[#C9A66B]/20 bg-[#151821] text-[#EDE6D8]'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="space-y-2">
          {!isPacifist ? (
            <Button
              size="lg"
              fullWidth
              disabled={!selectedVote}
              onClick={() => void submitSingleBallot(selectedVote)}
            >
              <Check className="h-4 w-4" />
              Gửi phiếu treo cổ
            </Button>
          ) : null}
          {!isIdiot ? (
            <Button
              variant={isPacifist ? 'primary' : 'secondary'}
              size={isPacifist ? 'lg' : 'md'}
              fullWidth
              onClick={() => void submitSingleBallot(null)}
            >
              {isPacifist ? 'Xác nhận phiếu tha sống' : 'Bỏ phiếu trắng (Tha sống)'}
            </Button>
          ) : null}
        </div>
      </SurfaceCard>
    </PrivacyCurtain>
  );
}
