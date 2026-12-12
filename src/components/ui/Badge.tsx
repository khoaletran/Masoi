import type { ReactNode } from 'react';

type BadgeTone = 'gold' | 'wolf' | 'villager' | 'neutral' | 'third_party';

const TONE_CLASSES: Record<BadgeTone, string> = {
  gold: 'bg-[#C9A66B]/15 text-[#C9A66B] border-[#C9A66B]/35',
  wolf: 'bg-[#A63D46]/20 text-[#e8939a] border-[#A63D46]/45',
  villager: 'bg-[#6989B5]/20 text-[#9dbce6] border-[#6989B5]/45',
  third_party: 'bg-[#C9A66B]/20 text-[#e4c48a] border-[#C9A66B]/45',
  neutral: 'bg-[#282E3D] text-[#D0D5DF] border-[#C9A66B]/20',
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
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
