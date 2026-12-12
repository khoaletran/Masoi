import type { ReactNode } from 'react';

interface SurfaceCardProps {
  children: ReactNode;
  className?: string;
  neutral?: boolean;
}

export function SurfaceCard({ children, className = '', neutral = false }: SurfaceCardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#C9A66B]/20 p-4 shadow-xl shadow-black/40 ${
        neutral ? 'neutral-slate-surface' : 'parchment-grain'
      } ${className}`}
    >
      {children}
    </div>
  );
}
