import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAppStore } from '@/application/stores/useAppStore';
import { SUPPORTED_ROLES, getRoleById } from '@/data/roles';
import {
  computeAverageDifficulty,
  countDeckCards,
  estimateMatchDurationMinutes,
  generateDeckRecommendations,
  getFactionCounts,
  getHighlightedInteractions,
  scoreDeck,
  validateDeck,
} from '@/domain/balance';
import { SeededRandom } from '@/domain/prng/seededRandom';
import type { DeckAllocation, DeckRecommendation } from '@/domain/types';
import { gameRepository } from '@/infrastructure/persistence/gameRepository';
import { Badge, Button, PageShell, RoleGlyph, SurfaceCard } from '@/components/ui';

type BuilderMode = 'auto' | 'semi' | 'manual';

function formatFactionSummary(allocation: DeckAllocation): string {
  let villagerCount = 0;
  let wolfKillers = 0;
  let wolfAllies = 0;
  let thirdPartyCount = 0;

  for (const [roleId, qty] of Object.entries(allocation)) {
    if (qty <= 0) continue;
    const role = getRoleById(roleId);
    if (!role) continue;
    if (role.faction === 'werewolf') {
      if (role.canParticipateInWolfAttack) {
        wolfKillers += qty;
      } else {
        wolfAllies += qty;
      }
    } else if (role.faction === 'third_party' || role.faction === 'lovers') {
      thirdPartyCount += qty;
    } else {
      villagerCount += qty;
    }
  }

  const parts: string[] = [`${villagerCount} Dân`];
  if (wolfAllies > 0) {
    parts.push(`${wolfKillers} Sói chọn mục tiêu + ${wolfAllies} đồng minh phe Sói`);
  } else {
    parts.push(`${wolfKillers} Sói`);
  }
  if (thirdPartyCount > 0) {
    parts.push(`${thirdPartyCount} phe khác`);
  }
  return parts.join(' · ');
}

export function DeckBuilderPage() {
  const navigate = useNavigate();
  const setup = useAppStore((s) => s.setupDraft);
  const inventory = useAppStore((s) => s.inventory);
  const setSelectedDeck = useAppStore((s) => s.setSelectedDeck);

  const [mode, setMode] = useState<BuilderMode>('auto');
  const [lockedRoles, setLockedRoles] = useState<DeckAllocation>({});
  const [manualDeck, setManualDeck] = useState<DeckAllocation>({
    werewolf: 1,
    seer: 1,
    bodyguard: 1,
    villager: Math.max(1, setup.playerCount - 3),
  });
  const [seedNonce, setSeedNonce] = useState(0);
  const [recentHashes, setRecentHashes] = useState<string[]>([]);
  const [selectedRecId, setSelectedRecId] = useState<string | null>(null);
  const [expandedRecIds, setExpandedRecIds] = useState<Record<string, boolean>>({});
  const [showBalanceChecker, setShowBalanceChecker] = useState(false);

  useEffect(() => {
    void gameRepository.getStatisticsSummary().then((stats) => {
      setRecentHashes(stats.recentDeckHashes);
    });
  }, []);

  const recommendations = useMemo<DeckRecommendation[]>(() => {
    const rng = new SeededRandom((setup.seed + seedNonce * 7919) >>> 0);
    return generateDeckRecommendations(
      {
        config: setup,
        inventory,
        lockedRoles: mode === 'semi' ? lockedRoles : {},
        recentDeckHashes: recentHashes,
        desiredCount: 4,
      },
      rng,
    );
  }, [setup, inventory, mode, lockedRoles, recentHashes, seedNonce]);

  const activeRec =
    recommendations.find((r) => r.id === selectedRecId) ?? recommendations[0] ?? null;

  const activeAllocation: DeckAllocation =
    mode === 'manual' ? manualDeck : (activeRec?.allocation ?? manualDeck);

  const hasDetective = (activeAllocation['pi'] ?? 0) > 0;

  const manualValidation = useMemo(
    () => validateDeck(manualDeck, setup.playerCount, inventory),
    [manualDeck, setup.playerCount, inventory],
  );
  const manualBalance = useMemo(
    () => scoreDeck(manualDeck, setup, recentHashes),
    [manualDeck, setup, recentHashes],
  );
  const manualFactions = useMemo(() => getFactionCounts(manualDeck), [manualDeck]);
  const manualInteractions = useMemo(
    () => getHighlightedInteractions(manualDeck),
    [manualDeck],
  );

  const toggleLockedRole = (roleId: string) => {
    setLockedRoles((prev) => {
      const next = { ...prev };
      if ((next[roleId] ?? 0) > 0) {
        delete next[roleId];
      } else {
        const currentLockedTotal = countDeckCards(next);
        if (currentLockedTotal < setup.playerCount) {
          next[roleId] = 1;
        }
      }
      return next;
    });
  };

  const adjustManualRole = (roleId: string, delta: -1 | 1) => {
    setManualDeck((prev) => {
      const cur = prev[roleId] ?? 0;
      const maxAvail = inventory[roleId] ?? 1;
      const nextVal = Math.max(0, Math.min(maxAvail, cur + delta));
      const copy = { ...prev };
      if (nextVal === 0) {
        delete copy[roleId];
      } else {
        copy[roleId] = nextVal;
      }
      return copy;
    });
  };

  const loadIntoManual = (alloc: DeckAllocation) => {
    setManualDeck({ ...alloc });
    setMode('manual');
  };

  const toggleDetails = (id: string) => {
    setExpandedRecIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleConfirmDeck = () => {
    if (mode === 'manual' && !manualValidation.valid) return;
    setSelectedDeck(activeAllocation);
    navigate('/deal');
  };

  const isBeginnerOrClassic = setup.experience === 'beginner' || setup.playStyle === 'classic';

  return (
    <PageShell
      title="Chọn đội hình"
      subtitle={`${setup.playerCount} người chơi · ${
        setup.playStyle === 'classic'
          ? 'Cơ bản'
          : setup.playStyle === 'tactical'
            ? 'Chiến thuật'
            : 'Hỗn loạn'
      }`}
      width="wide"
      backTo="/setup"
    >
      <div className="space-y-4">
        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#EDE8DF]/8 bg-[#18181A] p-1">
          {[
            { id: 'auto' as const, label: 'Đề xuất' },
            { id: 'semi' as const, label: 'Khóa vai' },
            { id: 'manual' as const, label: 'Tự chọn' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`h-10 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
                mode === tab.id
                  ? 'bg-[#C9A66B] text-[#121213]'
                  : 'text-[#A6A198] hover:text-[#EDE8DF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Semi-auto Locked Role Pinning */}
        {mode === 'semi' ? (
          <SurfaceCard>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
                <h2 className="font-display text-sm font-medium text-[#EDE8DF]">
                  Chọn vai trò bắt buộc
                </h2>
              </div>
              <Badge tone="gold">
                Đã khóa {countDeckCards(lockedRoles)}/{setup.playerCount}
              </Badge>
            </div>
            <p className="mb-3 text-xs text-[#A6A198]">
              Chạm để ghim lá bài muốn có mặt. Hệ thống tự ghép phần còn lại cân bằng.
            </p>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_ROLES.filter((r) => r.id !== 'villager').map((role) => {
                const pinned = (lockedRoles[role.id] ?? 0) > 0;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => toggleLockedRole(role.id)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      pinned
                        ? 'border-[#C9A66B] bg-[#C9A66B] text-[#121213]'
                        : 'border-[#EDE8DF]/8 bg-[#212124] text-[#EDE8DF] hover:bg-[#2A2A2E]'
                    }`}
                  >
                    {pinned ? <Lock className="h-3 w-3" strokeWidth={1.5} /> : null}
                    {role.name}
                  </button>
                );
              })}
            </div>
          </SurfaceCard>
        ) : null}

        {/* Auto & Semi-auto Recommendation Cards */}
        {mode !== 'manual' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-medium text-[#EDE8DF]">
                {isBeginnerOrClassic ? 'Gợi ý phù hợp cho nhóm bạn' : 'Các đội hình đề xuất'}
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSeedNonce((n) => n + 1);
                  setSelectedRecId(null);
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
                Đổi gợi ý
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {recommendations.map((rec, index) => {
                const isSelected = activeRec?.id === rec.id;
                const isExpanded = Boolean(expandedRecIds[rec.id]);
                const roleTypeCount = Object.keys(rec.allocation).length;
                const isEasyHighlight = index === 0 && isBeginnerOrClassic;

                return (
                  <SurfaceCard
                    key={rec.id}
                    className={`flex flex-col justify-between transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-[#C9A66B] bg-[#212124]'
                        : 'hover:border-[#EDE8DF]/20'
                    }`}
                  >
                    <div onClick={() => setSelectedRecId(rec.id)}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-medium text-[#EDE8DF]">
                              {rec.name}
                            </h3>
                            {isEasyHighlight ? <Badge tone="gold">Dễ chơi</Badge> : null}
                          </div>
                          <p className="font-mono-num mt-1 text-xs text-[#A6A198]">
                            {roleTypeCount} loại vai · {formatFactionSummary(rec.allocation)}
                          </p>
                        </div>
                        {isSelected ? (
                          <Badge tone="gold">
                            <Check className="h-3 w-3" strokeWidth={1.5} /> Đang chọn
                          </Badge>
                        ) : null}
                      </div>

                      {/* Role tags */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {Object.entries(rec.allocation).map(([roleId, qty]) => {
                          const role = getRoleById(roleId);
                          if (!role) return null;
                          const tone =
                            role.faction === 'werewolf'
                              ? 'wolf'
                              : role.faction === 'third_party'
                                ? 'third_party'
                                : 'villager';
                          return (
                            <Badge key={roleId} tone={tone}>
                              {qty}× {role.name}
                            </Badge>
                          );
                        })}
                      </div>

                      {/* Plain advice first */}
                      <div className="mt-3 rounded-xl border border-[#EDE8DF]/8 bg-[#141416] p-3 text-xs leading-relaxed text-[#EDE8DF]">
                        <span className="font-medium text-[#C9A66B]">Vì sao hợp nhóm này? </span>
                        <span className="text-[#A6A198]">{rec.description}</span>
                      </div>

                      {rec.warnings.length > 0 ? (
                        <div className="mt-3 rounded-lg border border-[#C9A66B]/25 bg-[#C9A66B]/10 px-3 py-2 text-xs text-[#D8B982]">
                          {rec.warnings[0]}
                        </div>
                      ) : null}

                      {/* Collapsible technical numbers & interactions */}
                      {isExpanded ? (
                        <div className="mt-3 space-y-2.5 border-t border-[#EDE8DF]/8 pt-3 text-xs">
                          <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#EDE8DF]/8 bg-[#141416] p-2.5 text-center">
                            <div>
                              <p className="text-[#7D7972]">Cân bằng</p>
                              <p className="font-mono-num mt-0.5 font-medium text-[#EDE8DF]">
                                {rec.balance.compositeScore}/100
                              </p>
                            </div>
                            <div>
                              <p className="text-[#7D7972]">Điểm gốc</p>
                              <p className="font-mono-num mt-0.5 font-medium text-[#EDE8DF]">
                                {rec.balance.rawBalanceScore > 0
                                  ? `+${rec.balance.rawBalanceScore}`
                                  : rec.balance.rawBalanceScore}
                              </p>
                            </div>
                            <div>
                              <p className="text-[#7D7972]">Ước tính</p>
                              <p className="font-mono-num mt-0.5 font-medium text-[#EDE8DF]">
                                ~{rec.estimatedMinutes} phút
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs text-[#A6A198]">
                            <span className="font-medium text-[#C9A66B]">{rec.balance.verdict}</span>
                            <span className="font-mono-num">
                              Độ khó {rec.averageDifficulty}/5 · {rec.nightRoundCount} vòng/đêm
                            </span>
                          </div>

                          {rec.highlightedInteractions.length > 0 ? (
                            <ul className="space-y-1 text-xs text-[#A6A198]">
                              {rec.highlightedInteractions.map((note, idx) => (
                                <li key={idx}>• {note}</li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      ) : null}

                      <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleDetails(rec.id);
                          }}
                          className="inline-flex items-center gap-1 text-xs text-[#A6A198] hover:text-[#EDE8DF] cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                          )}
                          {isExpanded ? 'Ẩn chi tiết' : 'Xem chi tiết'}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            loadIntoManual(rec.allocation);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs text-[#C9A66B] hover:underline cursor-pointer"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Chỉnh tay
                        </button>
                      </div>
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          </div>
        ) : (
          /* Manual Deck Builder + Balance Checker */
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
            <SurfaceCard className="lg:col-span-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-medium text-[#EDE8DF]">
                    Tự chọn lá bài
                  </h2>
                  <p className="font-mono-num mt-0.5 text-xs text-[#A6A198]">
                    Đã chọn {manualValidation.totalCards}/{setup.playerCount} lá
                  </p>
                </div>
                <Badge tone={manualValidation.valid ? 'gold' : 'wolf'}>
                  {manualBalance.rawBalanceScore > 0
                    ? `Điểm +${manualBalance.rawBalanceScore}`
                    : `Điểm ${manualBalance.rawBalanceScore}`}
                </Badge>
              </div>

              <p className="font-mono-num mt-2 text-xs text-[#A6A198]">
                {formatFactionSummary(manualDeck)}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-[#EDE8DF]/8 bg-[#141416] p-3 text-center text-xs">
                <div>
                  <p className="text-[#7D7972]">Đánh giá</p>
                  <p className="mt-0.5 font-medium text-[#C9A66B]">{manualBalance.verdict}</p>
                </div>
                <div>
                  <p className="text-[#7D7972]">Tỷ lệ phe</p>
                  <p className="font-mono-num mt-0.5 font-medium text-[#EDE8DF]">
                    {manualFactions.villager}D / {manualFactions.werewolf}S
                    {manualFactions.third_party > 0 ? ` / ${manualFactions.third_party}K` : ''}
                  </p>
                </div>
                <div>
                  <p className="text-[#7D7972]">Thời lượng</p>
                  <p className="font-mono-num mt-0.5 font-medium text-[#EDE8DF]">
                    ~{estimateMatchDurationMinutes(manualDeck, setup)} phút
                  </p>
                </div>
              </div>

              {manualValidation.errors.map((err, i) => (
                <div
                  key={i}
                  className="mt-2.5 flex items-start gap-2 rounded-lg border border-[#B54952]/35 bg-[#B54952]/12 p-2.5 text-xs text-[#E59AA0]"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
                  <span>{err.message}</span>
                </div>
              ))}

              {manualValidation.warnings.map((w, i) => (
                <div
                  key={i}
                  className="mt-2.5 rounded-lg border border-[#C9A66B]/25 bg-[#C9A66B]/10 p-2.5 text-xs text-[#D8B982]"
                >
                  {w.message}
                </div>
              ))}

              <div className="mt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowBalanceChecker((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#C9A66B] hover:underline cursor-pointer"
                >
                  <Scale className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {showBalanceChecker ? 'Ẩn chi tiết' : 'Xem chi tiết'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setManualDeck({
                      werewolf: 1,
                      seer: 1,
                      bodyguard: 1,
                      villager: Math.max(1, setup.playerCount - 3),
                    })
                  }
                  className="text-xs text-[#A6A198] hover:text-[#EDE8DF] cursor-pointer"
                >
                  Khôi phục mẫu cơ bản
                </button>
              </div>

              {showBalanceChecker ? (
                <div className="mt-3 space-y-1.5 rounded-xl border border-[#EDE8DF]/8 bg-[#141416] p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#A6A198]">Điểm gốc (40%)</span>
                    <span className="font-mono-num">{manualBalance.balancePointsScore}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A6A198]">Tương tác kỹ năng (25%)</span>
                    <span className="font-mono-num">{manualBalance.interactionScore}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A6A198]">Tỷ lệ phe (20%)</span>
                    <span className="font-mono-num">{manualBalance.factionRatioScore}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A6A198]">Phù hợp kinh nghiệm (10%)</span>
                    <span className="font-mono-num">{manualBalance.experienceFitScore}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A6A198]">Độ khó trung bình</span>
                    <span className="font-mono-num">{computeAverageDifficulty(manualDeck)}/5</span>
                  </div>
                  <div className="flex justify-between border-t border-[#EDE8DF]/8 pt-1.5 font-medium text-[#C9A66B]">
                    <span>Tổng hợp</span>
                    <span className="font-mono-num">{manualBalance.compositeScore}/100</span>
                  </div>
                  {manualInteractions.length > 0 ? (
                    <div className="pt-1 text-[#A6A198]">
                      {manualInteractions.map((note, idx) => (
                        <p key={idx}>• {note}</p>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </SurfaceCard>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-7">
              {SUPPORTED_ROLES.map((role) => {
                const count = manualDeck[role.id] ?? 0;
                const invMax = inventory[role.id] ?? 0;
                return (
                  <div
                    key={role.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#EDE8DF]/8 bg-[#18181A] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <RoleGlyph roleId={role.id} faction={role.faction} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#EDE8DF]">
                          {role.name}
                          <span className="font-mono-num ml-1.5 text-xs font-normal text-[#7D7972]">
                            ({role.balanceScore !== null ? (role.balanceScore > 0 ? `+${role.balanceScore}` : role.balanceScore) : '?'})
                          </span>
                        </p>
                        <p className="truncate text-xs text-[#A6A198]">
                          Kho: <span className="tabular-nums">{invMax}</span> lá · {role.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={count <= 0}
                        onClick={() => adjustManualRole(role.id, -1)}
                        aria-label={`Giảm ${role.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EDE8DF]/10 bg-[#212124] text-[#EDE8DF] transition-colors duration-150 hover:bg-[#2A2A2E] disabled:opacity-30 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <span className="font-mono-num w-6 text-center text-sm font-medium">
                        {count}
                      </span>
                      <button
                        type="button"
                        disabled={count >= invMax}
                        onClick={() => adjustManualRole(role.id, 1)}
                        aria-label={`Tăng ${role.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EDE8DF]/10 bg-[#212124] text-[#EDE8DF] transition-colors duration-150 hover:bg-[#2A2A2E] disabled:opacity-30 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {hasDetective ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#C9A66B]/30 bg-[#C9A66B]/10 px-4 py-3 text-xs text-[#D8B982]">
            <span>
              Đội hình có <strong>Thám tử (P.I.)</strong>: hãy kiểm tra lại thứ tự ghế ngồi đúng theo vòng tròn ngoài đời.
            </span>
            <button
              type="button"
              onClick={() => navigate('/setup')}
              className="shrink-0 whitespace-nowrap font-medium text-[#C9A66B] underline cursor-pointer"
            >
              Sửa ghế
            </button>
          </div>
        ) : null}

        <Button
          size="lg"
          fullWidth
          disabled={mode === 'manual' && !manualValidation.valid}
          onClick={handleConfirmDeck}
        >
          <span>Chia bài vật lý</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Button>
      </div>
    </PageShell>
  );
}
