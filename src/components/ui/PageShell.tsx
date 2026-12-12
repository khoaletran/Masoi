import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useAppStore } from '@/application/stores/useAppStore';
import { SubtitleBanner } from './SubtitleBanner';

interface PageShellProps {
  title?: string;
  subtitle?: string;
  backTo?: string;
  onBack?: () => void;
  atmosphere?: 'night' | 'dawn' | 'neutral';
  headerRight?: ReactNode;
  children: ReactNode;
  hideBack?: boolean;
}

export function PageShell({
  title,
  subtitle,
  backTo,
  onBack,
  atmosphere = 'night',
  headerRight,
  children,
  hideBack = false,
}: PageShellProps) {
  const navigate = useNavigate();
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);

  const bgImage =
    atmosphere === 'dawn'
      ? '/backgrounds/dawn_village.jpg'
      : atmosphere === 'night'
        ? '/backgrounds/night_village.jpg'
        : null;

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#101218] text-[#EDE6D8]">
      {bgImage ? (
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-22 transition-opacity duration-700"
          style={{ backgroundImage: `url(${bgImage})` }}
          aria-hidden="true"
        />
      ) : null}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#101218]/80 via-[#101218]/90 to-[#101218]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-24 pt-4">
        {title || !hideBack || headerRight ? (
          <header className="mb-4 flex items-center justify-between gap-3 border-b border-[#C9A66B]/15 pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {!hideBack && (backTo || onBack) ? (
                <button
                  type="button"
                  onClick={() => {
                    if (onBack) onBack();
                    else if (backTo) navigate(backTo);
                  }}
                  aria-label="Quay lại"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A66B]/25 bg-[#202531] text-[#EDE6D8] hover:bg-[#282E3D] cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              ) : null}
              <div className="min-w-0">
                {title ? (
                  <h1 className="truncate font-display text-xl font-bold tracking-tight text-[#EDE6D8]">
                    {title}
                  </h1>
                ) : null}
                {subtitle ? (
                  <p className="truncate text-xs text-[#9EA5B3]">{subtitle}</p>
                ) : null}
              </div>
            </div>
            {headerRight ? <div className="shrink-0">{headerRight}</div> : null}
          </header>
        ) : null}

        <motion.main
          className="flex-1 flex flex-col"
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.22 }}
        >
          {children}
        </motion.main>
      </div>

      <SubtitleBanner />
    </div>
  );
}
