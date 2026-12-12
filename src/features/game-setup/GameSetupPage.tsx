import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { buildDefaultPlayers, useAppStore } from '@/application/stores/useAppStore';
import { Badge, Button, PageShell, SurfaceCard } from '@/components/ui';
import type {
  DayVotingMode,
  ExperienceLevel,
  FirstNightRule,
  NarrationStyle,
  PlayStyle,
  WolfTieBreaker,
} from '@/domain/types';

const PLAY_STYLES: { id: PlayStyle; label: string; desc: string }[] = [
  { id: 'classic', label: 'Cơ bản', desc: 'Ít vai phức tạp, ưu tiên suy luận' },
  { id: 'tactical', label: 'Chiến thuật', desc: 'Nhiều kỹ năng soi, bảo vệ và khắc chế' },
  { id: 'chaos', label: 'Hỗn loạn', desc: 'Đổi phe, nhân bản và phe thứ ba' },
];

const EXPERIENCES: { id: ExperienceLevel; label: string }[] = [
  { id: 'beginner', label: 'Người mới' },
  { id: 'intermediate', label: 'Thông thường' },
  { id: 'advanced', label: 'Nâng cao' },
];

const NARRATION_STYLES: { id: NarrationStyle; label: string }[] = [
  { id: 'horror', label: 'Kinh dị' },
  { id: 'vietnamese_village', label: 'Làng quê Việt' },
  { id: 'fairytale', label: 'Cổ tích' },
  { id: 'humorous', label: 'Hài hước' },
  { id: 'concise', label: 'Ngắn gọn' },
];

export function GameSetupPage() {
  const navigate = useNavigate();
  const setup = useAppStore((s) => s.setupDraft);
  const updateSetup = useAppStore((s) => s.updateSetupDraft);

  const [showSeats, setShowSeats] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handlePlayerCountChange = (count: number) => {
    const clamped = Math.max(5, Math.min(15, count));
    const current = setup.players;
    const nextPlayers = Array.from({ length: clamped }, (_, idx) => {
      const existing = current[idx];
      return existing
        ? { ...existing, seatIndex: idx }
        : { id: `p_${idx + 1}`, name: `Ghế ${idx + 1}`, seatIndex: idx };
    });
    updateSetup({ playerCount: clamped, players: nextPlayers });
  };

  const handleNameChange = (idx: number, name: string) => {
    const nextPlayers = setup.players.map((p, i) => (i === idx ? { ...p, name } : p));
    updateSetup({ players: nextPlayers });
  };

  const moveSeat = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= setup.players.length) return;
    const copy = [...setup.players];
    const tmp = copy[idx]!;
    copy[idx] = copy[target]!;
    copy[target] = tmp;
    updateSetup({
      players: copy.map((p, seatIndex) => ({ ...p, seatIndex })),
    });
  };

  const resetNames = () => {
    updateSetup({ players: buildDefaultPlayers(setup.playerCount) });
  };

  const minNightSeconds = setup.playerCount * setup.turnDurationSeconds;
  const minNightFormatted = `${Math.floor(minNightSeconds / 60)} phút ${String(minNightSeconds % 60).padStart(2, '0')} giây`;

  return (
    <PageShell
      title="Chọn số người"
      subtitle="Bước 1/3 · Số người chơi"
      width="default"
      backTo="/"
    >
      <div className="space-y-4">
        {/* Step 1: Player count */}
        <SurfaceCard>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
              <h2 className="font-display text-base font-medium text-[#EDE8DF]">
                Số người chơi
              </h2>
            </div>
            <Badge tone="gold">{setup.playerCount} người</Badge>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((num) => {
              const active = setup.playerCount === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handlePlayerCountChange(num)}
                  className={`font-mono-num h-11 rounded-lg border text-sm font-medium transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'border-[#C9A66B] bg-[#C9A66B] text-[#121213]'
                      : 'border-[#EDE8DF]/8 bg-[#212124] text-[#EDE8DF] hover:bg-[#2A2A2E]'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-[#A6A198]">
            {setup.playerCount === 6
              ? 'Đội hình chuẩn 6 người: nhịp độ nhanh, mặc định Ghế 1–6.'
              : `Mặc định tên Ghế 1–${setup.playerCount}, chế độ Cơ bản.`}
          </p>
        </SurfaceCard>

        {/* Optional: Rename & Reorder Seats */}
        <SurfaceCard className="p-0 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSeats((v) => !v)}
            className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors duration-150 hover:bg-[#212124] cursor-pointer"
          >
            <div>
              <p className="text-sm font-medium text-[#EDE8DF]">Sửa tên và đổi ghế</p>
              <p className="mt-0.5 text-xs text-[#A6A198]">
                Mặc định Ghế 1–{setup.playerCount}
              </p>
            </div>
            {showSeats ? (
              <ChevronUp className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
            )}
          </button>

          {showSeats ? (
            <div className="border-t border-[#EDE8DF]/8 px-5 py-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#A6A198]">Sắp theo vòng tròn ngồi thực tế</span>
                <button
                  type="button"
                  onClick={resetNames}
                  className="shrink-0 whitespace-nowrap text-xs text-[#C9A66B] hover:underline cursor-pointer"
                >
                  Đặt lại tên
                </button>
              </div>
              <div className="space-y-2">
                {setup.players.map((player, idx) => (
                  <div key={player.id} className="flex items-center gap-2">
                    <span className="font-mono-num w-7 text-center text-xs text-[#7D7972]">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <input
                      type="text"
                      value={player.name}
                      maxLength={24}
                      aria-label={`Tên người chơi ghế ${idx + 1}`}
                      onChange={(e) => handleNameChange(idx, e.target.value)}
                      onBlur={(e) => {
                        if (!e.target.value.trim()) {
                          handleNameChange(idx, `Ghế ${idx + 1}`);
                        }
                      }}
                      className="h-10 flex-1 rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-sm text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSeat(idx, -1)}
                      aria-label={`Đưa ${player.name} lên`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EDE8DF]/8 bg-[#212124] text-[#A6A198] transition-colors duration-150 hover:text-[#EDE8DF] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === setup.players.length - 1}
                      onClick={() => moveSeat(idx, 1)}
                      aria-label={`Đưa ${player.name} xuống`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EDE8DF]/8 bg-[#212124] text-[#A6A198] transition-colors duration-150 hover:text-[#EDE8DF] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </SurfaceCard>

        {/* Optional: Advanced Rules & Timers */}
        <SurfaceCard className="p-0 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors duration-150 hover:bg-[#212124] cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-[#EDE8DF]">Luật nâng cao</p>
                <p className="mt-0.5 text-xs text-[#A6A198]">
                  {setup.playStyle === 'classic'
                    ? 'Cơ bản'
                    : setup.playStyle === 'tactical'
                      ? 'Chiến thuật'
                      : 'Hỗn loạn'}{' '}
                  · {setup.turnDurationSeconds}s/lượt ·{' '}
                  {setup.dayVotingMode === 'quick' ? 'Bỏ phiếu giơ tay' : 'Bỏ phiếu kín'}
                </p>
              </div>
            </div>
            {showAdvanced ? (
              <ChevronUp className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#A6A198]" strokeWidth={1.5} />
            )}
          </button>

          {showAdvanced ? (
            <div className="border-t border-[#EDE8DF]/8 px-5 py-4 space-y-5">
              {/* Style & Experience */}
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#A6A198]">Phong cách chơi</p>
                <div className="space-y-2">
                  {PLAY_STYLES.map((st) => {
                    const selected = setup.playStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => updateSetup({ playStyle: st.id })}
                        className={`w-full rounded-xl border p-3 text-left transition-colors duration-150 cursor-pointer ${
                          selected
                            ? 'border-[#C9A66B] bg-[#212124]'
                            : 'border-[#EDE8DF]/8 bg-[#141416] hover:border-[#EDE8DF]/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-[#EDE8DF]">{st.label}</span>
                          {selected ? <Badge tone="gold">Đang chọn</Badge> : null}
                        </div>
                        <p className="mt-1 text-xs text-[#A6A198]">{st.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <p className="pt-1 text-xs font-medium text-[#A6A198]">Kinh nghiệm nhóm chơi</p>
                <div className="grid grid-cols-3 gap-2">
                  {EXPERIENCES.map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => updateSetup({ experience: exp.id })}
                      className={`h-10 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        setup.experience === exp.id
                          ? 'border-[#C9A66B] bg-[#C9A66B] text-[#121213]'
                          : 'border-[#EDE8DF]/8 bg-[#212124] text-[#EDE8DF] hover:bg-[#2A2A2E]'
                      }`}
                    >
                      {exp.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Timers & Rules */}
              <div className="space-y-4 border-t border-[#EDE8DF]/8 pt-4 text-sm">
                <div>
                  <div className="mb-2 flex justify-between text-xs text-[#A6A198]">
                    <span>Thời gian mỗi lượt ban đêm</span>
                    <span className="font-mono-num font-medium text-[#C9A66B]">
                      {setup.turnDurationSeconds} giây
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[10, 15, 20, 30].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => updateSetup({ turnDurationSeconds: sec })}
                        className={`font-mono-num h-9 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          setup.turnDurationSeconds === sec
                            ? 'border-[#C9A66B] bg-[#C9A66B] text-[#121213]'
                            : 'border-[#EDE8DF]/8 bg-[#212124] text-[#EDE8DF] hover:bg-[#2A2A2E]'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-[#7D7972]">
                    Tối thiểu 1 vòng đêm:{' '}
                    <span className="font-mono-num text-[#EDE8DF]">{minNightFormatted}</span>
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-xs text-[#A6A198]">
                    <span>Thời gian thảo luận ban ngày</span>
                    <span className="font-mono-num font-medium text-[#C9A66B]">
                      {Math.round(setup.discussionDurationSeconds / 60)} phút
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[120, 180, 300].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => updateSetup({ discussionDurationSeconds: sec })}
                        className={`font-mono-num h-9 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          setup.discussionDurationSeconds === sec
                            ? 'border-[#C9A66B] bg-[#C9A66B] text-[#121213]'
                            : 'border-[#EDE8DF]/8 bg-[#212124] text-[#EDE8DF] hover:bg-[#2A2A2E]'
                        }`}
                      >
                        {sec / 60} phút
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex h-10 items-center justify-between rounded-lg border border-[#EDE8DF]/8 bg-[#212124] px-3 cursor-pointer">
                    <span className="text-xs text-[#EDE8DF]">Hiện vai khi chết</span>
                    <input
                      type="checkbox"
                      checked={setup.revealRoleOnDeath}
                      onChange={(e) => updateSetup({ revealRoleOnDeath: e.target.checked })}
                      className="h-4 w-4 accent-[#C9A66B]"
                    />
                  </label>

                  <label className="flex h-10 items-center justify-between rounded-lg border border-[#EDE8DF]/8 bg-[#212124] px-3 cursor-pointer">
                    <span className="text-xs text-[#EDE8DF]">Sói gợi ý tuần tự</span>
                    <input
                      type="checkbox"
                      checked={setup.sequentialWolfProposal}
                      onChange={(e) => updateSetup({ sequentialWolfProposal: e.target.checked })}
                      className="h-4 w-4 accent-[#C9A66B]"
                    />
                  </label>

                  <label className="flex h-10 items-center justify-between rounded-lg border border-[#EDE8DF]/8 bg-[#212124] px-3 cursor-pointer">
                    <span className="text-xs text-[#EDE8DF]">Giọng quản trò</span>
                    <input
                      type="checkbox"
                      checked={setup.enableTTS}
                      onChange={(e) => updateSetup({ enableTTS: e.target.checked })}
                      className="h-4 w-4 accent-[#C9A66B]"
                    />
                  </label>

                  <label className="flex h-10 items-center justify-between rounded-lg border border-[#EDE8DF]/8 bg-[#212124] px-3 cursor-pointer">
                    <span className="text-xs text-[#EDE8DF]">Nhạc nền đêm</span>
                    <input
                      type="checkbox"
                      checked={setup.enableAudio}
                      onChange={(e) => updateSetup({ enableAudio: e.target.checked })}
                      className="h-4 w-4 accent-[#C9A66B]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-[#A6A198]">
                      Khi Sói hòa phiếu
                    </label>
                    <select
                      value={setup.wolfTieBreaker}
                      onChange={(e) =>
                        updateSetup({ wolfTieBreaker: e.target.value as WolfTieBreaker })
                      }
                      className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
                    >
                      <option value="random">Ngẫu nhiên đồng phiếu</option>
                      <option value="no_kill">Không tấn công</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#A6A198]">
                      Luật đêm đầu tiên
                    </label>
                    <select
                      value={setup.firstNightRule}
                      onChange={(e) =>
                        updateSetup({ firstNightRule: e.target.value as FirstNightRule })
                      }
                      className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
                    >
                      <option value="standard">Sói cắn ngay đêm 1</option>
                      <option value="no_wolf_kill">Đêm 1 chỉ nhận mặt</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#A6A198]">
                      Chế độ bỏ phiếu ngày
                    </label>
                    <select
                      value={setup.dayVotingMode}
                      onChange={(e) =>
                        updateSetup({ dayVotingMode: e.target.value as DayVotingMode })
                      }
                      className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
                    >
                      <option value="quick">Nhanh (Giơ tay)</option>
                      <option value="accurate">Chính xác (Bỏ kín trên máy)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-[#A6A198]">
                      Giọng dẫn truyện
                    </label>
                    <select
                      value={setup.narrationStyle}
                      onChange={(e) =>
                        updateSetup({ narrationStyle: e.target.value as NarrationStyle })
                      }
                      className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
                    >
                      {NARRATION_STYLES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </SurfaceCard>

        <Button
          size="lg"
          fullWidth
          onClick={() => navigate('/deck')}
        >
          <span>Chọn đội hình</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Button>
      </div>
    </PageShell>
  );
}
