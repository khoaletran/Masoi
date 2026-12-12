import { Minus, Plus, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/application/stores/useAppStore';
import { OFFLINE_AUDIO_TEXTS } from '@/data/narration/offlineAudioManifest';
import { ALL_ROLES } from '@/data/roles';
import { countDeckCards } from '@/domain/balance';
import type {
  NarrationStyle,
  TtsEngineMode,
  TtsNeuralVoiceChoice,
} from '@/domain/types';
import { gameRepository } from '@/infrastructure/persistence/gameRepository';
import {
  isIOSDevice,
  speechEngine,
  type SpeechPlaybackSource,
  type SpeechVoiceInfo,
} from '@/infrastructure/speech/speechEngine';
import {
  clearTtsAudioCache,
  getTtsCacheStats,
  type TtsCacheStats,
} from '@/infrastructure/speech/ttsCache';
import { Badge, Button, Modal, PageShell, SurfaceCard } from '@/components/ui';

function formatPlaybackSourceHint(source: SpeechPlaybackSource | null): string | null {
  switch (source) {
    case 'online_neural':
      return 'Đang phát bằng giọng AI Online (đã lưu cache offline)';
    case 'cache':
      return 'Đang phát từ bộ nhớ đệm AI Offline';
    case 'offline_pack':
      return 'Đang phát bằng gói giọng AI Offline tích hợp';
    case 'device_tts':
      return 'Đang phát bằng giọng thiết bị (Web Speech)';
    case 'subtitle_only':
      return 'Chỉ hiển thị phụ đề';
    default:
      return null;
  }
}

export function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const inventory = useAppStore((s) => s.inventory);
  const speechSource = useAppStore((s) => s.speechSource);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const updateInventory = useAppStore((s) => s.updateInventory);
  const resetInventory = useAppStore((s) => s.resetInventory);
  const narrate = useAppStore((s) => s.narrate);

  const [voices, setVoices] = useState<SpeechVoiceInfo[]>([]);
  const [showAllLanguages, setShowAllLanguages] = useState(false);
  const [cacheStats, setCacheStats] = useState<TtsCacheStats>({ count: 0, totalBytes: 0 });
  const [invSearch, setInvSearch] = useState('');
  const [confirmResetDb, setConfirmResetDb] = useState(false);

  const refreshCacheStats = useCallback(() => {
    void getTtsCacheStats().then(setCacheStats);
  }, []);

  useEffect(() => {
    const load = () =>
      setVoices(speechEngine.listVoices({ includeOtherLanguages: showAllLanguages }));
    load();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', load);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
    }
    return undefined;
  }, [showAllLanguages]);

  useEffect(() => {
    refreshCacheStats();
  }, [refreshCacheStats, speechSource]);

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

  const showDeviceVoicePicker =
    settings.ttsEngineMode === 'device_tts' || voices.length > 0;
  const onlyCompactOnIos = isIOSDevice() && speechEngine.hasOnlyCompactVietnameseVoice();
  const sourceHint = formatPlaybackSourceHint(speechSource);
  const cacheKb = Math.round(cacheStats.totalBytes / 1024);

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
              <span>Giọng đọc quản trò tiếng Việt</span>
              <input
                type="checkbox"
                checked={settings.enableTTS}
                onChange={(e) => void updateSettings({ enableTTS: e.target.checked })}
                className="h-4 w-4 accent-[#C9A66B]"
              />
            </label>

            <div>
              <label
                htmlFor="tts-engine-mode"
                className="mb-1.5 block text-xs text-[#A6A198]"
              >
                Chế độ giọng đọc
              </label>
              <select
                id="tts-engine-mode"
                value={settings.ttsEngineMode}
                onChange={(e) =>
                  void updateSettings({ ttsEngineMode: e.target.value as TtsEngineMode })
                }
                className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
              >
                <option value="auto">Tự động (AI Online + Gói Offline)</option>
                <option value="offline_pack">Chỉ dùng gói AI Offline</option>
                <option value="device_tts">Giọng mặc định thiết bị</option>
              </select>
            </div>

            {settings.ttsEngineMode !== 'device_tts' ? (
              <div>
                <label
                  htmlFor="tts-neural-voice"
                  className="mb-1.5 block text-xs text-[#A6A198]"
                >
                  Giọng quản trò AI
                </label>
                <select
                  id="tts-neural-voice"
                  value={settings.ttsNeuralVoice}
                  onChange={(e) =>
                    void updateSettings({
                      ttsNeuralVoice: e.target.value as TtsNeuralVoiceChoice,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-3 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
                >
                  <option value="auto">Tự động theo phong cách</option>
                  <option value="vi-VN-NamMinhNeural">Nam Minh (Nam trầm)</option>
                  <option value="vi-VN-HoaiMyNeural">Hoài Mỹ (Nữ truyền cảm)</option>
                </select>
              </div>
            ) : null}

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-[#A6A198]">
                <span>Tốc độ đọc</span>
                <span className="font-mono-num text-[#EDE8DF]">
                  {settings.ttsRate.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.25}
                step={0.05}
                value={settings.ttsRate}
                onChange={(e) => void updateSettings({ ttsRate: Number(e.target.value) })}
                aria-label="Tốc độ đọc"
                className="w-full accent-[#C9A66B]"
              />
            </div>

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

            {showDeviceVoicePicker ? (
              <div className="space-y-2 rounded-xl border border-[#EDE8DF]/8 bg-[#141416]/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="tts-device-voice" className="text-xs text-[#A6A198]">
                    Giọng thiết bị dự phòng (chỉ lọc tiếng Việt)
                  </label>
                </div>
                <select
                  id="tts-device-voice"
                  value={settings.ttsVoiceURI ?? ''}
                  onChange={(e) =>
                    void updateSettings({ ttsVoiceURI: e.target.value || null })
                  }
                  className="h-9 w-full rounded-lg border border-[#EDE8DF]/10 bg-[#141416] px-2.5 text-xs text-[#EDE8DF] focus:border-[#C9A66B] focus:outline-none"
                >
                  <option value="">Tự động chọn giọng tiếng Việt tốt nhất</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <label className="flex items-center justify-between text-[11px] text-[#7D7972] cursor-pointer">
                  <span>Hiện thêm giọng ngôn ngữ khác</span>
                  <input
                    type="checkbox"
                    checked={showAllLanguages}
                    onChange={(e) => setShowAllLanguages(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#C9A66B]"
                  />
                </label>
                {onlyCompactOnIos ? (
                  <p className="text-[11px] leading-relaxed text-[#A6A198]">
                    Mẹo iOS: nếu dùng giọng thiết bị, bạn có thể tải thêm bản Nâng cao trong Cài đặt → Trợ năng → Nội dung được đọc → Tiếng Việt.
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-[#7D7972]">
                Gói giọng AI Offline và phụ đề tiếng Việt luôn sẵn sàng ngay cả khi mất mạng.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  speechEngine.unlock();
                  narrate(OFFLINE_AUDIO_TEXTS.test_sample, {
                    offlineClipKey: 'test_sample',
                  });
                }}
              >
                <Volume2 className="h-4 w-4" strokeWidth={1.5} />
                Nghe thử giọng quản trò
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  speechEngine.unlock();
                  narrate(
                    'Mời Khoa nhận lấy điện thoại và thực hiện nghi thức trong bóng tối.',
                    { offlineClipKey: 'turn_seat_1' },
                  );
                }}
              >
                Thử đọc tên riêng
              </Button>
            </div>

            {sourceHint ? (
              <p className="text-[11px] text-[#C9A66B]">{sourceHint}</p>
            ) : null}

            <div className="flex items-center justify-between border-t border-[#EDE8DF]/8 pt-3 text-xs">
              <span className="text-[#A6A198]">
                Bộ nhớ đệm AI: <span className="font-mono-num text-[#EDE8DF]">{cacheStats.count}</span> câu ({cacheKb} KB)
              </span>
              <button
                type="button"
                disabled={cacheStats.count === 0}
                onClick={async () => {
                  await clearTtsAudioCache();
                  refreshCacheStats();
                }}
                className="text-xs font-medium text-[#C9A66B] hover:underline disabled:opacity-40 cursor-pointer"
              >
                Xóa cache
              </button>
            </div>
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
