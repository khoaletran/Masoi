import { ArrowDown, ArrowUp, Clock, Sparkles, Users } from 'lucide-react';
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
  { id: 'tactical', label: 'Chiến thuật', desc: 'Nhiều kỹ năng soi, bảo vệ & khắc chế' },
  { id: 'chaos', label: 'Hỗn loạn', desc: 'Đổi phe, nhân bản & phe thứ ba' },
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

  const handlePlayerCountChange = (count: number) => {
    const clamped = Math.max(5, Math.min(15, count));
    const current = setup.players;
    const nextPlayers = Array.from({ length: clamped }, (_, idx) => {
      const existing = current[idx];
      return existing
        ? { ...existing, seatIndex: idx }
        : { id: `p_${idx + 1}`, name: `Người chơi ${idx + 1}`, seatIndex: idx };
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
    <PageShell title="Thiết lập trận đấu" subtitle="Tối ưu cho 5–15 người chơi" backTo="/">
      <div className="space-y-4">
        {/* Player count */}
        <SurfaceCard>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#C9A66B]" />
              <h2 className="font-display text-base font-bold">Số người chơi</h2>
            </div>
            <Badge tone="gold">{setup.playerCount} người</Badge>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((num) => {
              const active = setup.playerCount === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handlePlayerCountChange(num)}
                  className={`min-h-[42px] rounded-xl border text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218]'
                      : 'border-[#C9A66B]/20 bg-[#161922] text-[#EDE6D8] hover:border-[#C9A66B]/50'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
          {setup.playerCount === 6 ? (
            <p className="mt-2 text-xs text-[#C9A66B]">
              Đội hình chuẩn 6 người: cân bằng tối ưu và nhịp độ nhanh.
            </p>
          ) : null}
        </SurfaceCard>

        {/* Seating Roster */}
        <SurfaceCard>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold">Danh sách & vị trí ngồi</h2>
              <p className="text-xs text-[#9EA5B3]">Thứ tự ghế ảnh hưởng tới kỹ năng Thám tử (P.I.).</p>
            </div>
            <button
              type="button"
              onClick={resetNames}
              className="text-xs text-[#C9A66B] hover:underline cursor-pointer"
            >
              Đặt lại tên
            </button>
          </div>
          <div className="space-y-2">
            {setup.players.map((player, idx) => (
              <div key={player.id} className="flex items-center gap-2">
                <span className="w-7 text-center text-xs font-semibold text-[#C9A66B]">
                  #{idx + 1}
                </span>
                <input
                  type="text"
                  value={player.name}
                  maxLength={24}
                  aria-label={`Tên người chơi ghế ${idx + 1}`}
                  onChange={(e) => handleNameChange(idx, e.target.value)}
                  onBlur={(e) => {
                    if (!e.target.value.trim()) {
                      handleNameChange(idx, `Người chơi ${idx + 1}`);
                    }
                  }}
                  className="flex-1 rounded-xl border border-[#C9A66B]/20 bg-[#141720] px-3 py-2 text-sm text-[#EDE6D8] focus:border-[#C9A66B] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSeat(idx, -1)}
                  aria-label={`Đưa ${player.name} lên`}
                  className="rounded-lg border border-[#C9A66B]/15 bg-[#161922] p-2 text-[#9EA5B3] hover:text-[#EDE6D8] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === setup.players.length - 1}
                  onClick={() => moveSeat(idx, 1)}
                  aria-label={`Đưa ${player.name} xuống`}
                  className="rounded-lg border border-[#C9A66B]/15 bg-[#161922] p-2 text-[#9EA5B3] hover:text-[#EDE6D8] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </SurfaceCard>

        {/* Style & Experience */}
        <SurfaceCard>
          <h2 className="font-display text-base font-bold mb-2.5">Phong cách & Kinh nghiệm</h2>
          <div className="space-y-2 mb-4">
            {PLAY_STYLES.map((st) => {
              const selected = setup.playStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => updateSetup({ playStyle: st.id })}
                  className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                    selected
                      ? 'border-[#C9A66B] bg-[#C9A66B]/12'
                      : 'border-[#C9A66B]/15 bg-[#161922] hover:border-[#C9A66B]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#EDE6D8]">{st.label}</span>
                    {selected ? <Badge tone="gold">Đang chọn</Badge> : null}
                  </div>
                  <p className="mt-0.5 text-xs text-[#9EA5B3]">{st.desc}</p>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-[#9EA5B3] mb-1.5">Kinh nghiệm nhóm chơi</p>
          <div className="grid grid-cols-3 gap-2">
            {EXPERIENCES.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => updateSetup({ experience: exp.id })}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer ${
                  setup.experience === exp.id
                    ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218]'
                    : 'border-[#C9A66B]/20 bg-[#161922] text-[#EDE6D8]'
                }`}
              >
                {exp.label}
              </button>
            ))}
          </div>
        </SurfaceCard>

        {/* Timers & Rules */}
        <SurfaceCard>
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-[#C9A66B]" />
            <h2 className="font-display text-base font-bold">Thời gian & Luật bàn chơi</h2>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <div className="flex justify-between text-xs text-[#9EA5B3] mb-1.5">
                <span>Thời gian mỗi lượt ban đêm</span>
                <span className="text-[#C9A66B] font-semibold">{setup.turnDurationSeconds} giây</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[10, 15, 20, 30].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => updateSetup({ turnDurationSeconds: sec })}
                    className={`min-h-[38px] rounded-lg border text-xs font-semibold cursor-pointer ${
                      setup.turnDurationSeconds === sec
                        ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218]'
                        : 'border-[#C9A66B]/20 bg-[#161922] text-[#EDE6D8]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-[#9EA5B3]">
                Thời lượng tối thiểu 1 vòng đêm: <strong className="text-[#EDE6D8]">{minNightFormatted}</strong>
              </p>
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#9EA5B3] mb-1.5">
                <span>Thời gian thảo luận ban ngày</span>
                <span className="text-[#C9A66B] font-semibold">
                  {Math.round(setup.discussionDurationSeconds / 60)} phút
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[120, 180, 300].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => updateSetup({ discussionDurationSeconds: sec })}
                    className={`min-h-[38px] rounded-lg border text-xs font-semibold cursor-pointer ${
                      setup.discussionDurationSeconds === sec
                        ? 'border-[#C9A66B] bg-[#C9A66B] text-[#101218]'
                        : 'border-[#C9A66B]/20 bg-[#161922] text-[#EDE6D8]'
                    }`}
                  >
                    {sec / 60} phút
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <label className="flex items-center justify-between rounded-xl border border-[#C9A66B]/15 bg-[#161922] px-3 py-2.5 cursor-pointer">
                <span className="text-xs">Hiện vai khi chết</span>
                <input
                  type="checkbox"
                  checked={setup.revealRoleOnDeath}
                  onChange={(e) => updateSetup({ revealRoleOnDeath: e.target.checked })}
                  className="h-4 w-4 accent-[#C9A66B]"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-[#C9A66B]/15 bg-[#161922] px-3 py-2.5 cursor-pointer">
                <span className="text-xs">Sói gợi ý tuần tự</span>
                <input
                  type="checkbox"
                  checked={setup.sequentialWolfProposal}
                  onChange={(e) => updateSetup({ sequentialWolfProposal: e.target.checked })}
                  className="h-4 w-4 accent-[#C9A66B]"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-[#C9A66B]/15 bg-[#161922] px-3 py-2.5 cursor-pointer">
                <span className="text-xs">Giọng quản trò</span>
                <input
                  type="checkbox"
                  checked={setup.enableTTS}
                  onChange={(e) => updateSetup({ enableTTS: e.target.checked })}
                  className="h-4 w-4 accent-[#C9A66B]"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-[#C9A66B]/15 bg-[#161922] px-3 py-2.5 cursor-pointer">
                <span className="text-xs">Nhạc nền đêm</span>
                <input
                  type="checkbox"
                  checked={setup.enableAudio}
                  onChange={(e) => updateSetup({ enableAudio: e.target.checked })}
                  className="h-4 w-4 accent-[#C9A66B]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-[#9EA5B3] mb-1">Khi Sói hòa phiếu</label>
                <select
                  value={setup.wolfTieBreaker}
                  onChange={(e) =>
                    updateSetup({ wolfTieBreaker: e.target.value as WolfTieBreaker })
                  }
                  className="w-full rounded-xl border border-[#C9A66B]/20 bg-[#141720] px-2.5 py-2 text-xs text-[#EDE6D8]"
                >
                  <option value="random">Ngẫu nhiên đồng phiếu</option>
                  <option value="no_kill">Không tấn công</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#9EA5B3] mb-1">Luật đêm đầu tiên</label>
                <select
                  value={setup.firstNightRule}
                  onChange={(e) =>
                    updateSetup({ firstNightRule: e.target.value as FirstNightRule })
                  }
                  className="w-full rounded-xl border border-[#C9A66B]/20 bg-[#141720] px-2.5 py-2 text-xs text-[#EDE6D8]"
                >
                  <option value="standard">Sói cắn ngay đêm 1</option>
                  <option value="no_wolf_kill">Đêm 1 chỉ nhận mặt</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-[#9EA5B3] mb-1">Chế độ bỏ phiếu ngày</label>
                <select
                  value={setup.dayVotingMode}
                  onChange={(e) =>
                    updateSetup({ dayVotingMode: e.target.value as DayVotingMode })
                  }
                  className="w-full rounded-xl border border-[#C9A66B]/20 bg-[#141720] px-2.5 py-2 text-xs text-[#EDE6D8]"
                >
                  <option value="quick">Nhanh (Giơ tay)</option>
                  <option value="accurate">Chính xác (Bỏ kín trên máy)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#9EA5B3] mb-1">Giọng dẫn truyện</label>
                <select
                  value={setup.narrationStyle}
                  onChange={(e) =>
                    updateSetup({ narrationStyle: e.target.value as NarrationStyle })
                  }
                  className="w-full rounded-xl border border-[#C9A66B]/20 bg-[#141720] px-2.5 py-2 text-xs text-[#EDE6D8]"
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
        </SurfaceCard>

        <Button
          size="lg"
          fullWidth
          onClick={() => navigate('/deck')}
        >
          <Sparkles className="h-5 w-5" />
          Gợi ý tổ hợp nhân vật
        </Button>
      </div>
    </PageShell>
  );
}
