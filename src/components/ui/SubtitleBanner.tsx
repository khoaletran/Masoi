import { Volume2 } from 'lucide-react';
import { useAppStore } from '@/application/stores/useAppStore';

export function SubtitleBanner() {
  const subtitle = useAppStore((s) => s.currentSubtitle);
  const narrate = useAppStore((s) => s.narrate);

  if (!subtitle) return null;

  return (
    <div
      className="fixed bottom-3 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 rounded-xl border border-[#C9A66B]/35 bg-[#12151D]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-md"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={() => narrate(subtitle)}
          aria-label="Đọc lại lời quản trò"
          className="mt-0.5 shrink-0 rounded-lg bg-[#202531] p-1.5 text-[#C9A66B] hover:bg-[#282E3D] cursor-pointer"
        >
          <Volume2 className="h-4 w-4" />
        </button>
        <p className="text-xs leading-relaxed text-[#EDE6D8]">{subtitle}</p>
      </div>
    </div>
  );
}
