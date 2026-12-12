import type { ReactNode } from 'react';

interface SurfaceCardProps {
  children: ReactNode;
  className?: string;
  neutral?: boolean;
}

export function SurfaceCard({ children, className = '', neutral = false }: SurfaceCardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#EDE8DF]/8 p-5 ${
        neutral ? 'bg-[#161618]' : 'bg-[#18181A]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
