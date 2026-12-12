import { Loader2, Volume2 } from 'lucide-react';
import { useAppStore } from '@/application/stores/useAppStore';
import type { SpeechPlaybackSource } from '@/infrastructure/speech/speechEngine';

function getSourceLabel(source: SpeechPlaybackSource | null): string | null {
  switch (source) {
    case 'online_neural':
      return 'AI';
    case 'cache':
      return 'Cache';
    case 'offline_pack':
      return 'Offline';
    case 'device_tts':
      return 'Thiết bị';
    default:
      return null;
  }
}

export function SubtitleBanner() {
  const subtitle = useAppStore((s) => s.currentSubtitle);
  const speechSource = useAppStore((s) => s.speechSource);
  const isLoading = useAppStore((s) => s.isSpeechLoading);
  const lastOfflineClipKey = useAppStore((s) => s.lastOfflineClipKey);
  const narrate = useAppStore((s) => s.narrate);

  if (!subtitle) return null;

  const badgeText = getSourceLabel(speechSource);

  return (
    <div
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-xl border border-[#EDE8DF]/12 bg-[#18181A]/95 px-3.5 py-2.5 backdrop-blur-md"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => narrate(subtitle, { offlineClipKey: lastOfflineClipKey })}
          aria-label="Đọc lại lời quản trò"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EDE8DF]/10 bg-[#212124] text-[#C9A66B] transition-colors duration-150 hover:bg-[#2A2A2E] cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          ) : (
            <Volume2 className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
        <p className="min-w-0 flex-1 truncate text-xs text-[#EDE8DF]" title={subtitle}>
          {subtitle}
        </p>
        {badgeText ? (
          <span className="shrink-0 rounded-md border border-[#C9A66B]/25 bg-[#212124] px-1.5 py-0.5 text-[10px] font-medium text-[#C9A66B]">
            {badgeText}
          </span>
        ) : null}
      </div>
    </div>
  );
}
