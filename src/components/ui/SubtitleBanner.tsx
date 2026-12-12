import { Volume2 } from 'lucide-react';
import { useAppStore } from '@/application/stores/useAppStore';

export function SubtitleBanner() {
  const subtitle = useAppStore((s) => s.currentSubtitle);
  const narrate = useAppStore((s) => s.narrate);

  if (!subtitle) return null;

  return (
    <div
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-xl border border-[#EDE8DF]/12 bg-[#18181A]/95 px-3.5 py-2.5 backdrop-blur-md"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => narrate(subtitle)}
          aria-label="Đọc lại lời quản trò"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EDE8DF]/10 bg-[#212124] text-[#C9A66B] transition-colors duration-150 hover:bg-[#2A2A2E] cursor-pointer"
        >
          <Volume2 className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <p className="min-w-0 flex-1 truncate text-xs text-[#EDE8DF]" title={subtitle}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}
