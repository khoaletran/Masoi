import { Check, EyeOff, Lock, Shield, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/application/stores/useAppStore';
import { resolveTurnSeatClipKey } from '@/data/narration/offlineAudioManifest';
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
  const currentActor = game.players.find((p) => p.id === currentPlayerId);
  const prompt = buildBlindTurnPrompt(game, currentPlayerId, roundState.roundType);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [witchHealSelected, setWitchHealSelected] = useState(false);
  const [witchPoisonTargetId, setWitchPoisonTargetId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(game.config.turnDurationSeconds);
  const [submitting, setSubmitting] = useState(false);
  const [resultCovered, setResultCovered] = useState(false);

  // Reset local turn form when player or round changes
  useEffect(() => {
    setSelectedIds([]);
    setWitchHealSelected(false);
    setWitchPoisonTargetId(null);
    setSecondsLeft(game.config.turnDurationSeconds);
    setSubmitting(false);
    setResultCovered(false);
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
      narrate(line, {
        offlineClipKey: resolveTurnSeatClipKey(currentActor?.seatIndex ?? 0),
      });
    }
  }, [
    blindUiStep,
    prompt.playerName,
    currentActor?.seatIndex,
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
    narrate(line, { offlineClipKey: 'turn_complete' });
    await completeBlindTurn();
  };

  if (blindUiStep === 'HANDOFF') {
    return (
      <div className="flex flex-1 flex-col justify-center space-y-4">
        <SurfaceCard neutral className="px-5 py-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#EDE8DF]/10 bg-[#212124]">
            <Shield className="h-5 w-5 text-[#C9A66B]" strokeWidth={1.5} />
          </div>
          <p className="text-xs font-medium text-[#A6A198]">
            Đêm <span className="tabular-nums">{game.nightNumber}</span>, lượt{' '}
            <span className="tabular-nums">
              {roundState.currentTurnIndex + 1}/{roundState.turnOrder.length}
            </span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-[#EDE8DF]">
            Đưa máy cho {prompt.playerName}
          </h2>
          <p className="mt-2 text-sm text-[#A6A198]">
            Giữ màn hình riêng tư trước khi mở lượt.
          </p>
          <Button
            size="lg"
            variant="primary"
            fullWidth
            className="mt-6"
            onClick={revealBlindTurnAction}
          >
            Tôi là {prompt.playerName}
          </Button>
        </SurfaceCard>
      </div>
    );
  }

  if (blindUiStep === 'ACTION') {
    return (
      <PrivacyCurtain label="Thao tác ban đêm đang được che">
        <SurfaceCard neutral className="space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-[#EDE8DF]/8 pb-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#C9A66B]">{prompt.playerName}</p>
              <h2 className="truncate font-display text-lg font-medium text-[#EDE8DF]">
                {prompt.heading}
              </h2>
            </div>
            <TimerRing
              secondsRemaining={secondsLeft}
              totalSeconds={game.config.turnDurationSeconds}
            />
          </div>

          <p className="text-xs leading-relaxed text-[#A6A198]">{prompt.instruction}</p>

          {prompt.privateNotice ? (
            <div className="rounded-xl border border-[#C9A66B]/25 bg-[#141416] p-3 text-xs text-[#D8B982]">
              {prompt.privateNotice}
            </div>
          ) : null}

          {prompt.teammateHintNames.length > 0 ? (
            <div className="flex items-start gap-2 rounded-xl border border-[#EDE8DF]/10 bg-[#141416] p-3 text-xs text-[#EDE8DF]">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A66B]" strokeWidth={1.5} />
              <div>
                <span className="font-medium text-[#C9A66B]">Đồng đội cùng nhóm: </span>
                <span>{prompt.teammateHintNames.join(', ')}</span>
              </div>
            </div>
          ) : null}

          {prompt.wolfProposalHint ? (
            <div className="rounded-xl border border-[#EDE8DF]/10 bg-[#141416] p-3 text-xs text-[#A6A198]">
              <span className="font-medium text-[#C9A66B]">Đề xuất trước đó: </span>
              {prompt.wolfProposalHint}
            </div>
          ) : null}

          {prompt.selectionMode === 'witch_dual' ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-[#EDE8DF]/10 bg-[#141416] p-3">
                <p className="text-xs text-[#A6A198]">Mục tiêu của bầy Sói đêm nay</p>
                <p className="mt-1 font-display text-base font-medium text-[#EDE8DF]">
                  {prompt.witchVictimName ?? 'Không có nạn nhân nào'}
                </p>
                {prompt.witchVictimName && prompt.witchHealRemaining > 0 ? (
                  <button
                    type="button"
                    onClick={() => setWitchHealSelected((v) => !v)}
                    className={`mt-3 h-10 w-full rounded-lg border px-3 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      witchHealSelected
                        ? 'border-[#C9A66B] bg-[#C9A66B] text-[#121213]'
                        : 'border-[#EDE8DF]/10 bg-[#212124] text-[#EDE8DF] hover:bg-[#2A2A2E]'
                    }`}
                  >
                    {witchHealSelected
                      ? `Đã chọn cứu ${prompt.witchVictimName}`
                      : `Dùng bình cứu (còn ${prompt.witchHealRemaining})`}
                  </button>
                ) : (
                  <p className="mt-1.5 text-xs text-[#7D7972]">
                    Bình cứu:{' '}
                    {prompt.witchHealRemaining > 0 ? 'Không có nạn nhân để cứu' : 'Đã dùng hết'}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#EDE8DF]/10 bg-[#141416] p-3">
                <p className="mb-2 text-xs font-medium text-[#C9A66B]">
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
                          className={`min-h-11 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'border-[#C9A66B] bg-[#C9A66B] text-[#121213]'
                              : 'border-[#EDE8DF]/10 bg-[#212124] text-[#EDE8DF] hover:bg-[#2A2A2E]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[#7D7972]">Bạn đã sử dụng hết bình độc.</p>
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
                    className={`min-h-12 rounded-xl border px-3 py-2 text-left transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'border-[#C9A66B] bg-[#C9A66B] text-[#121213]'
                        : 'border-[#EDE8DF]/10 bg-[#212124] text-[#EDE8DF] hover:bg-[#2A2A2E]'
                    }`}
                  >
                    <p className="truncate text-sm font-medium">{opt.label}</p>
                    {opt.sublabel ? (
                      <p
                        className={`text-xs ${
                          active ? 'text-[#121213]/75' : 'text-[#A6A198]'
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
              <Check className="h-4 w-4" strokeWidth={1.5} />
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

  // RESULT step:
  // 1. Show private result clearly (Kết quả soi -> Target -> VERDICT) with "Che kết quả" button
  // 2. Once covered, show neutral wait screen ("Đã xong · 07 giây") with NO result visible,
  //    or advance directly to next player's HANDOFF once timer is 0.
  const outcome = game.lastTurnOutcome;
  const submittedAction = roundState.actions[currentPlayerId];
  const isInvestigation =
    submittedAction &&
    !submittedAction.skip &&
    (submittedAction.kind === 'SEER_INSPECT' ||
      submittedAction.kind === 'AURA_SEER_INSPECT' ||
      submittedAction.kind === 'PI_INSPECT' ||
      submittedAction.kind === 'SORCERESS_INSPECT');
  const inspectedTarget =
    submittedAction?.targetIds[0]
      ? game.players.find((p) => p.id === submittedAction.targetIds[0])
      : undefined;

  const mustWait = game.config.strictBlindTimer && secondsLeft > 0;
  const formattedSeconds = `${String(secondsLeft).padStart(2, '0')} giây`;
  const nextPlayerId = roundState.turnOrder[roundState.currentTurnIndex + 1];
  const nextPlayerName = nextPlayerId
    ? game.players.find((p) => p.id === nextPlayerId)?.name
    : null;

  if (resultCovered) {
    return (
      <div className="flex flex-1 flex-col justify-center">
        <SurfaceCard neutral className="space-y-4 px-5 py-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#EDE8DF]/10 bg-[#212124]">
            <Lock className="h-5 w-5 text-[#C9A66B]" strokeWidth={1.5} />
          </div>
          <p className="font-mono-num text-sm font-medium text-[#C9A66B]">
            {mustWait ? `Đã xong · ${formattedSeconds}` : 'Đã xong'}
          </p>
          <h2 className="font-display text-2xl font-medium text-[#EDE8DF]">
            {nextPlayerName ? `Đưa máy cho ${nextPlayerName}` : 'Hoàn tất vòng đêm'}
          </h2>
          {mustWait ? (
            <div className="flex justify-center pt-1">
              <TimerRing
                secondsRemaining={secondsLeft}
                totalSeconds={game.config.turnDurationSeconds}
              />
            </div>
          ) : null}
          <Button
            size="lg"
            fullWidth
            disabled={mustWait}
            onClick={() => void handleFinishTurn()}
          >
            {mustWait
              ? `Đang chờ (${formattedSeconds})`
              : nextPlayerName
                ? `Mở lượt ${nextPlayerName}`
                : 'Tiếp tục'}
          </Button>
        </SurfaceCard>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-center">
      <SurfaceCard neutral className="space-y-5 px-5 py-7 text-center">
        {isInvestigation && outcome ? (
          <div className="space-y-2 py-2">
            <p className="text-xs font-medium text-[#A6A198]">Kết quả soi</p>
            {inspectedTarget ? (
              <p className="text-lg font-medium text-[#EDE8DF]">{inspectedTarget.name}</p>
            ) : null}
            <p className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#C9A66B]">
              {outcome.summary.toUpperCase()}
            </p>
            {submittedAction?.kind === 'PI_INSPECT' && outcome.details[0] ? (
              <p className="pt-2 text-xs text-[#A6A198]">{outcome.details[0]}</p>
            ) : null}
          </div>
        ) : (
          <div className="space-y-2 py-2">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl border border-[#EDE8DF]/10 bg-[#212124]">
              <Check className="h-5 w-5 text-[#C9A66B]" strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-2xl font-medium text-[#EDE8DF]">
              {outcome?.heading ?? 'Đã ghi nhận'}
            </h2>
            {outcome?.summary ? (
              <p className="text-sm text-[#A6A198]">{outcome.summary}</p>
            ) : null}
          </div>
        )}

        <Button
          size="lg"
          fullWidth
          onClick={() => {
            if (mustWait) {
              setResultCovered(true);
            } else {
              void handleFinishTurn();
            }
          }}
        >
          <EyeOff className="h-4 w-4" strokeWidth={1.5} />
          Che kết quả
        </Button>
      </SurfaceCard>
    </div>
  );
}
