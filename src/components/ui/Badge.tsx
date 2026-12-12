import type { ReactNode } from 'react';

type BadgeTone = 'gold' | 'wolf' | 'villager' | 'neutral' | 'third_party';

const TONE_CLASSES: Record<BadgeTone, string> = {
  gold: 'bg-[#C9A66B]/12 text-[#D8B982] border-[#C9A66B]/30',
  wolf: 'bg-[#B54952]/15 text-[#E59AA0] border-[#B54952]/35',
  villager: 'bg-[#6384B0]/15 text-[#9DBBE3] border-[#6384B0]/35',
  third_party: 'bg-[#C9A66B]/12 text-[#D8B982] border-[#C9A66B]/30',
  neutral: 'bg-[#212124] text-[#A6A198] border-[#EDE8DF]/10',
};

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-normal tabular-nums ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
