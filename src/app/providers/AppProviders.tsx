import { useEffect, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { useAppStore } from '@/application/stores/useAppStore';

export function AppProviders({ children }: { children: ReactNode }) {
  const initialized = useAppStore((s) => s.initialized);
  const initialize = useAppStore((s) => s.initialize);
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  if (!initialized) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#101218] text-[#EDE6D8]">
        <div className="text-center">
          <p className="font-display text-xl font-bold text-[#C9A66B]">WolfHost</p>
          <p className="mt-1 text-xs text-[#9EA5B3]">Đang chuẩn bị bàn chơi...</p>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'user' : 'never'}>
      {children}
    </MotionConfig>
  );
}
