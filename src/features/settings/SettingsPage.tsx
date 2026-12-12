import { Minus, Plus, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/application/stores/useAppStore';
import { ALL_ROLES } from '@/data/roles';
import { countDeckCards } from '@/domain/balance';
import type { NarrationStyle } from '@/domain/types';
import { gameRepository } from '@/infrastructure/persistence/gameRepository';
import { speechEngine, type SpeechVoiceInfo } from '@/infrastructure/speech/speechEngine';
import { Badge, Button, Modal, PageShell, SurfaceCard } from '@/components/ui';

export function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const inventory = useAppStore((s) => s.inventory);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const updateInventory = useAppStore((s) => s.updateInventory);
  const resetInventory = useAppStore((s) => s.resetInventory);
  const narrate = useAppStore((s) => s.narrate);

  const [voices, setVoices] = useState<SpeechVoiceInfo[]>([]);
  const [invSearch, setInvSearch] = useState('');
  const [confirmResetDb, setConfirmResetDb] = useState(false);

  useEffect(() => {
    const load = () => setVoices(speechEngine.listVoices());
    load();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', load);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
    }
    return undefined;
  }, []);

  const totalInventoryCards = countDeckCards(inventory);
  const filteredRoles = ALL_ROLES.filter((r) => {
    const q = invSearch.trim().toLowerCase();
    if (!q) return true;
    return r.name.toLowerCase().includes(q) || r.englishName.toLowerCase().includes(q);
  });

  const adjustInventory = (roleId: string, delta: -1 | 1) => {
    const cur = inventory[roleId] ?? 0;
    const nextVal = Math.max(0, Math.min(30, cur + delta));
    void updateInventory({ ...inventory, [roleId]: nextVal });
  };

  return (
    <PageShell
      title="Cài đặt & Kho bài"
      subtitle="Tùy chỉnh giọng đọc và bộ bài 92 lá"
      width="wide"
      backTo="/"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-5">
          <SurfaceCard className="space-y-4">
            <h2 className="font-display text-base font-medium text-[#EDE8DF]">
              Quản trò và âm thanh
            </h2>

            <label className="flex items-center justify-between text-sm text-[#EDE8DF] cursor-pointer">
              <span>Âm thanh nền và chuông chuyển pha</span>
              <input
                type="checkbox"
                checked={settings.enableAudio}
                onChange={(e) => void updateSettings({ enableAudio: e.target.checked })}
                className="h-4 w-4 accent-[#C9A66B]"
              />
            </label>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-[#A6A198]">
                <span>Âm lượng</span>
                <span className="font-mono-num text-[#EDE8DF]">
                  {Math.round(settings.audioVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.audioVolume}
                onChange={(e) => void updateSettings({ audioVolume: Number(e.target.value) })}
                className="w-full accent-[#C9A66B]"
              />
            </div>

            <label className="flex items-center justify-between text-sm text-[#EDE8DF] cursor-pointer">
              <span>Giọng đọc tiếng Việt (Web Speech)</span>
              <input
                type="checkbox"
                checked={settings.enableTTS}
                onChange={(e) => void updateSettings({ enableTTS: e.target.checked })}
                className="h-4 w-4 accent-[#C9A66B]"
              />
            </label>

            <div>
              <label className="mb-1.5 block text-xs text-[#A6A198]">
                Phong cách dẫn truyện
              </label>
              <select
                value={settings.narrationStyle}
                onChange={(e) =>
                  void updateSettings({ narrationStyle: e.target.value as NarrationStyle })
                }
                className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
              >
                <option value="horror">Kinh dị</option>
                <option value="detective">Trinh thám</option>
                <option value="vietnamese_village">Làng quê Việt</option>
                <option value="fairytale">Cổ tích</option>
                <option value="humorous">Hài hước</option>
                <option value="concise">Ngắn gọn</option>
              </select>
            </div>

            {voices.length > 0 ? (
              <div>
                <label className="mb-1.5 block text-xs text-[#A6A198]">Giọng hệ thống</label>
                <select
                  value={settings.ttsVoiceURI ?? ''}
                  onChange={(e) =>
                    void updateSettings({ ttsVoiceURI: e.target.value || null })
                  }
                  className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
                >
                  <option value="">Tự động chọn giọng tiếng Việt</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-[#7D7972]">
                Thiết bị chưa cung cấp giọng nói hệ thống; phụ đề tiếng Việt vẫn hiển thị đầy đủ khi chơi offline.
              </p>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                narrate(
                  'Đêm thứ nhất buông xuống ngôi làng. Mọi người hãy nhắm mắt và giữ bí mật vai trò.',
                )
              }
            >
              <Volume2 className="h-4 w-4" strokeWidth={1.5} />
              Nghe thử giọng quản trò
            </Button>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <h2 className="font-display text-base font-medium text-[#EDE8DF]">
              Bảo mật và trải nghiệm
            </h2>

            <label className="flex items-start justify-between gap-3 text-sm text-[#EDE8DF] cursor-pointer">
              <div>
                <p>Khóa đồng hồ lượt ẩn danh (Blind Turn)</p>
                <p className="mt-0.5 text-xs text-[#A6A198]">
                  Giữ màn hình đến hết giờ để tránh lộ vai trò qua tốc độ bấm.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.strictBlindTimer}
                onChange={(e) => void updateSettings({ strictBlindTimer: e.target.checked })}
                className="mt-1 h-4 w-4 shrink-0 accent-[#C9A66B]"
              />
            </label>

            <label className="flex items-start justify-between gap-3 text-sm text-[#EDE8DF] cursor-pointer">
              <div>
                <p>Giảm hiệu ứng chuyển động</p>
                <p className="mt-0.5 text-xs text-[#A6A198]">
                  Hữu ích cho máy cấu hình nhẹ hoặc tiết kiệm pin.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => void updateSettings({ reducedMotion: e.target.checked })}
                className="mt-1 h-4 w-4 shrink-0 accent-[#C9A66B]"
              />
            </label>
          </SurfaceCard>

          <Button
            variant="danger"
            fullWidth
            onClick={() => setConfirmResetDb(true)}
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
            Xóa toàn bộ lịch sử và dữ liệu cục bộ
          </Button>
        </div>

        {/* Physical Card Inventory Editor */}
        <SurfaceCard className="space-y-3 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-medium text-[#EDE8DF]">
                Kho bài vật lý sở hữu
              </h2>
              <p className="mt-0.5 text-xs text-[#A6A198]">
                Đối chiếu số lượng lá bài với bộ bài vật lý thực tế của bạn.
              </p>
            </div>
            <Badge tone="gold">{totalInventoryCards} lá</Badge>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={invSearch}
              onChange={(e) => setInvSearch(e.target.value)}
              placeholder="Tìm tên lá bài"
              className="h-9 flex-1 rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] placeholder:text-[#7D7972] focus:border-[#C9A66B] focus:outline-none"
            />
            <Button
              variant="secondary"
              size="sm"
              className="shrink-0"
              onClick={() => void resetInventory()}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Mặc định 92
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {filteredRoles.map((role) => {
              const count = inventory[role.id] ?? 0;
              return (
                <div
                  key={role.id}
                  className="flex h-11 items-center justify-between gap-2 rounded-lg border border-[#EDE8DF]/8 bg-[#212124] px-3 text-xs"
                >
                  <span className="truncate font-medium text-[#EDE8DF]">{role.name}</span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustInventory(role.id, -1)}
                      aria-label={`Giảm kho ${role.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#EDE8DF]/10 bg-[#18181A] text-[#EDE8DF] transition-colors duration-150 hover:bg-[#2A2A2E] cursor-pointer"
                    >
                      <Minus className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                    <span className="font-mono-num w-6 text-center font-medium text-[#EDE8DF]">
                      {count}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustInventory(role.id, 1)}
                      aria-label={`Tăng kho ${role.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#EDE8DF]/10 bg-[#18181A] text-[#EDE8DF] transition-colors duration-150 hover:bg-[#2A2A2E] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      </div>

      <Modal
        open={confirmResetDb}
        title="Xóa dữ liệu cục bộ?"
        onClose={() => setConfirmResetDb(false)}
      >
        <p className="text-sm text-[#A6A198]">
          Hành động này sẽ xóa toàn bộ lịch sử trận đấu, thống kê, cài đặt và đặt lại kho bài về mặc định.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setConfirmResetDb(false)}>
            Hủy
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              await gameRepository.clearAllData();
              setConfirmResetDb(false);
              window.location.reload();
            }}
          >
            Xóa toàn bộ
          </Button>
        </div>
      </Modal>
    </PageShell>
  );
}
