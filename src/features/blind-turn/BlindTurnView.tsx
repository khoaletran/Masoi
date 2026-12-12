import { Check, Lock, Shield, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/application/stores/useAppStore';
import { renderNarrationLine } from '@/data/narration/templates';
import { buildBlindTurnPrompt } from '@/domain/blind-turn';
import { Button, PrivacyCurtain, SurfaceCard, TimerRing } from '@/components/ui';

export function BlindTurnView() {
  const game = useAppStore((s) => s.activeGame)!;
  const blindUiStep = useAppStore((s) => s.blindUiStep);
  const revealBlindTurnAction = useAppStore((s) => s.revealBlindTurnAction);
  const submitBlindAction = useAppStore((s) => s.submitBlindAction);
  const completeBlindTurn = useAppStore((s) => s.completeBlindTurn);
  const narrate = useAppStore((s) => s.narrate);

  const roundState = game.nightRoundState!;
  const currentPlayerId = roundState.turnOrder[roundState.currentTurnIndex]!;
  const prompt = buildBlindTurnPrompt(game, currentPlayerId, roundState.roundType);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [witchHealSelected, setWitchHealSelected] = useState(false);
  const [witchPoisonTargetId, setWitchPoisonTargetId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(game.config.turnDurationSeconds);
  const [submitting, setSubmitting] = useState(false);

  // Reset local turn form when player or round changes
  useEffect(() => {
    setSelectedIds([]);
    setWitchHealSelected(false);
    setWitchPoisonTargetId(null);
    setSecondsLeft(game.config.turnDurationSeconds);
    setSubmitting(false);
  }, [currentPlayerId, roundState.roundType, game.nightNumber, game.config.turnDurationSeconds]);

  // Speak player turn call on HANDOFF
  useEffect(() => {
    if (blindUiStep === 'HANDOFF') {
      const line = renderNarrationLine(
        game.config.narrationStyle,
        'PLAYER_TURN',
        { playerName: prompt.playerName, nightNumber: game.nightNumber },
        roundState.currentTurnIndex,
      );
      narrate(line);
    }
  }, [
    blindUiStep,
    prompt.playerName,
    game.nightNumber,
    game.config.narrationStyle,
    roundState.currentTurnIndex,
    narrate,
  ]);

  // Countdown tick during ACTION and strict RESULT wait
  useEffect(() => {
    if (blindUiStep !== 'ACTION' && blindUiStep !== 'RESULT') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [blindUiStep]);

  // Auto-submit safe skip/default if ACTION timer expires
  useEffect(() => {
    if (blindUiStep !== 'ACTION' || secondsLeft > 0 || submitting) return;
    setSubmitting(true);
    const fallbackTargets =
      !prompt.allowSkip && prompt.selectionMode === 'single' && prompt.options[0]
        ? [prompt.options[0].id]
        : !prompt.allowSkip &&
            prompt.selectionMode === 'double' &&
            prompt.options.length >= 2
          ? [prompt.options[0]!.id, prompt.options[1]!.id]
          : [];
    void submitBlindAction({
      playerId: prompt.playerId,
      targetIds: fallbackTargets,
      skip: prompt.allowSkip && fallbackTargets.length === 0,
    });
  }, [
    blindUiStep,
    secondsLeft,
    submitting,
    prompt.allowSkip,
    prompt.selectionMode,
    prompt.options,
    prompt.playerId,
    submitBlindAction,
  ]);

  const toggleTarget = (id: string) => {
    if (prompt.selectionMode === 'double') {
      setSelectedIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= 2) return [prev[1]!, id];
        return [...prev, id];
      });
    } else {
      setSelectedIds((prev) => (prev[0] === id ? [] : [id]));
    }
  };

  const canConfirmAction = (() => {
    if (prompt.selectionMode === 'witch_dual') return true;
    if (prompt.selectionMode === 'confirm_only') return selectedIds.length === 1;
    if (prompt.selectionMode === 'double') return selectedIds.length === 2;
    if (prompt.selectionMode === 'single') return selectedIds.length === 1;
    return true;
  })();

  const handleSubmit = async (forceSkip = false) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (prompt.selectionMode === 'witch_dual') {
        const victimId = game.pendingWolfVictims[0] ?? null;
        await submitBlindAction({
          playerId: prompt.playerId,
          healVictimId: !forceSkip && witchHealSelected && victimId ? victimId : null,
          poisonTargetId: !forceSkip ? witchPoisonTargetId : null,
          skip: forceSkip || (!witchHealSelected && !witchPoisonTargetId),
        });
      } else {
        await submitBlindAction({
          playerId: prompt.playerId,
          targetIds: forceSkip ? [] : selectedIds,
          skip: forceSkip,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinishTurn = async () => {
    const line = renderNarrationLine(
      game.config.narrationStyle,
      'TURN_COMPLETE',
      { nightNumber: game.nightNumber },
      roundState.currentTurnIndex,
    );
    narrate(line);
    await completeBlindTurn();
  };

  const progressLabel = `Đêm ${game.nightNumber} • Vòng ${game.currentRoundIndex + 1}/${game.plannedNightRounds.length} • Lượt ${roundState.currentTurnIndex + 1}/${roundState.turnOrder.length}`;

  if (blindUiStep === 'HANDOFF') {
    return (
      <div className="flex flex-1 flex-col justify-center space-y-4">
        <SurfaceCard neutral className="text-center py-8 px-5">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C9A66B]/30 bg-[#141720]">
            <Shield className="h-6 w-6 text-[#C9A66B]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
            {progressLabel}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#EDE6D8]">
            {prompt.playerName}
          </h2>
          <p className="mt-2 text-sm text-[#9EA5B3]">
            Hãy cầm điện thoại, quay màn hình về phía riêng tư rồi mở lượt.
          </p>
          <Button
            size="lg"
            variant="neutral"
            fullWidth
            className="mt-6 border-[#C9A66B] bg-[#C9A66B] text-[#101218] font-semibold"
            onClick={revealBlindTurnAction}
          >
            Tôi là {prompt.playerName} — Mở lượt
          </Button>
        </SurfaceCard>
      </div>
    );
  }

  if (blindUiStep === 'ACTION') {
    return (
      <PrivacyCurtain label="Thao tác ban đêm đang được che">
        <SurfaceCard neutral className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#C9A66B]/15 pb-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A66B]">
                {prompt.playerName}
              </p>
              <h2 className="truncate font-display text-lg font-bold text-[#EDE6D8]">
                {prompt.heading}
              </h2>
            </div>
            <TimerRing
              secondsRemaining={secondsLeft}
              totalSeconds={game.config.turnDurationSeconds}
            />
          </div>

          <p className="text-xs leading-relaxed text-[#D6D9E0]">{prompt.instruction}</p>

          {prompt.privateNotice ? (
            <div className="rounded-xl border border-[#C9A66B]/30 bg-[#141720] p-3 text-xs text-[#e4c48a]">
              {prompt.privateNotice}
            </div>
          ) : null}

          {prompt.teammateHintNames.length > 0 ? (
            <div className="flex items-start gap-2 rounded-xl border border-[#C9A66B]/25 bg-[#141720] p-3 text-xs text-[#EDE6D8]">
              <Users className="h-4 w-4 shrink-0 text-[#C9A66B] mt-0.5" />
              <div>
                <span className="font-semibold text-[#C9A66B]">Đồng đội cùng nhóm: </span>
                <span>{prompt.teammateHintNames.join(', ')}</span>
              </div>
            </div>
          ) : null}

          {prompt.wolfProposalHint ? (
            <div className="rounded-xl border border-[#C9A66B]/25 bg-[#141720] p-2.5 text-xs text-[#D6D9E0]">
              <span className="font-semibold text-[#C9A66B]">Đề xuất trước đó: </span>
              {prompt.wolfProposalHint}
            </div>
          ) : null}

          {prompt.selectionMode === 'witch_dual' ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-[#C9A66B]/25 bg-[#141720] p-3">
                <p className="text-xs text-[#9EA5B3]">Mục tiêu của bầy Sói đêm nay</p>
                <p className="mt-1 font-display text-base font-bold text-[#EDE6D8]">
                  {prompt.witchVictimName ?? 'Không có nạn nhân nào'}
                </p>
                {prompt.witchVictimName && prompt.witchHealRemaining > 0 ? (
                  <button
                    type="button"
                    onClick={() => setWitchHealSelected((v) => !v)}
                    className={`mt-2.5 w-full rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                      witchHealSelected
                        ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218]'
                        : 'border-[#C9A66B]/30 bg-[#202531] text-[#EDE6D8]'
                    }`}
                  >
                    {witchHealSelected
                      ? `Đã chọn cứu ${prompt.witchVictimName}`
                      : `Dùng bình cứu (còn ${prompt.witchHealRemaining})`}
                  </button>
                ) : (
                  <p className="mt-1.5 text-xs text-[#9EA5B3]">
                    Bình cứu: {prompt.witchHealRemaining > 0 ? 'Không có nạn nhân để cứu' : 'Đã dùng hết'}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#C9A66B]/20 bg-[#141720] p-3">
                <p className="text-xs font-semibold text-[#C9A66B] mb-2">
                  Bình thuốc độc (còn {prompt.witchPoisonRemaining})
                </p>
                {prompt.witchPoisonRemaining > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {prompt.options.map((opt) => {
                      const active = witchPoisonTargetId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setWitchPoisonTargetId((prev) => (prev === opt.id ? null : opt.id))
                          }
                          className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-left text-xs font-medium cursor-pointer ${
                            active
                              ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218] font-semibold'
                              : 'border-[#C9A66B]/20 bg-[#202531] text-[#EDE6D8]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[#9EA5B3]">Bạn đã sử dụng hết bình độc.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {prompt.options.map((opt) => {
                const active = selectedIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleTarget(opt.id)}
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218]'
                        : 'border-[#C9A66B]/20 bg-[#151821] text-[#EDE6D8] hover:border-[#C9A66B]/50'
                    }`}
                  >
                    <p className="truncate text-sm font-semibold">{opt.label}</p>
                    {opt.sublabel ? (
                      <p
                        className={`text-[11px] ${
                          active ? 'text-[#101218]/75' : 'text-[#9EA5B3]'
                        }`}
                      >
                        {opt.sublabel}
                      </p>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-2 pt-1">
            <Button
              size="lg"
              fullWidth
              disabled={!canConfirmAction || submitting}
              onClick={() => void handleSubmit(false)}
            >
              <Check className="h-4 w-4" />
              Xác nhận
            </Button>
            {prompt.allowSkip ? (
              <Button
                size="md"
                variant="secondary"
                fullWidth
                disabled={submitting}
                onClick={() => void handleSubmit(true)}
              >
                {prompt.skipLabel}
              </Button>
            ) : null}
          </div>
        </SurfaceCard>
      </PrivacyCurtain>
    );
  }

  // RESULT step with strict blind timer lock to prevent timing leaks
  const outcome = game.lastTurnOutcome;
  const mustWait = game.config.strictBlindTimer && secondsLeft > 0;

  return (
    <PrivacyCurtain label="Kết quả lượt đang được che">
      <SurfaceCard neutral className="text-center space-y-4 py-6 px-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C9A66B]/30 bg-[#141720]">
          <Lock className="h-5 w-5 text-[#C9A66B]" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A66B]">
          {prompt.playerName} • Hoàn tất
        </p>
        <h2 className="font-display text-xl font-bold text-[#EDE6D8]">
          {outcome?.heading ?? 'Đã ghi nhận lựa chọn'}
        </h2>
        <p className="text-sm text-[#EDE6D8]">{outcome?.summary}</p>
        {outcome && outcome.details.length > 0 ? (
          <div className="rounded-xl border border-[#C9A66B]/30 bg-[#141720] p-3 text-xs text-[#e4c48a] space-y-1">
            {outcome.details.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        ) : null}

        {mustWait ? (
          <div className="flex flex-col items-center gap-2 pt-2">
            <TimerRing
              secondsRemaining={secondsLeft}
              totalSeconds={game.config.turnDurationSeconds}
            />
            <p className="text-xs text-[#9EA5B3]">
              Đang đồng bộ thời gian lượt ẩn danh để tránh lộ vai trò qua tốc độ bấm...
            </p>
          </div>
        ) : null}

        <Button
          size="lg"
          fullWidth
          disabled={mustWait}
          onClick={() => void handleFinishTurn()}
        >
          {mustWait ? `Chờ hết giờ (${secondsLeft}s)` : 'Đặt máy xuống & Chuyển lượt'}
        </Button>
      </SurfaceCard>
    </PrivacyCurtain>
  );
}
