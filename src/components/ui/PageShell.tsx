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
  width?: 'narrow' | 'default' | 'wide';
  headerRight?: ReactNode;
  children: ReactNode;
  hideBack?: boolean;
}

const WIDTH_CLASSES: Record<NonNullable<PageShellProps['width']>, string> = {
  narrow: 'max-w-md',
  default: 'max-w-2xl',
  wide: 'max-w-4xl',
};

export function PageShell({
  title,
  subtitle,
  backTo,
  onBack,
  atmosphere = 'night',
  width = 'default',
  headerRight,
  children,
  hideBack = false,
}: PageShellProps) {
  const navigate = useNavigate();
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const currentSubtitle = useAppStore((s) => s.currentSubtitle);

  const bgImage =
    atmosphere === 'dawn'
      ? '/backgrounds/dawn_village.jpg'
      : atmosphere === 'night'
        ? '/backgrounds/night_village.jpg'
        : null;

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#121213] text-[#EDE8DF]">
      {bgImage ? (
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-16 transition-opacity duration-500"
          style={{ backgroundImage: `url(${bgImage})` }}
          aria-hidden="true"
        />
      ) : null}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#121213]/80 via-[#121213]/92 to-[#121213]"
        aria-hidden="true"
      />

      <div
        className={`relative z-10 mx-auto flex min-h-dvh w-full ${WIDTH_CLASSES[width]} flex-col px-4 sm:px-6 pt-4 sm:pt-6 ${
          currentSubtitle ? 'pb-24' : 'pb-8'
        }`}
      >
        {title || !hideBack || headerRight ? (
          <header className="mb-6 flex min-h-14 items-center justify-between gap-3 border-b border-[#EDE8DF]/8 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              {!hideBack && (backTo || onBack) ? (
                <button
                  type="button"
                  onClick={() => {
                    if (onBack) onBack();
                    else if (backTo) navigate(backTo);
                  }}
                  aria-label="Quay lại"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EDE8DF]/10 bg-[#18181A] text-[#EDE8DF] transition-colors duration-150 hover:bg-[#212124] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A66B] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                </button>
              ) : null}
              <div className="min-w-0">
                {title ? (
                  <h1 className="truncate font-display text-xl sm:text-2xl font-medium tracking-tight text-[#EDE8DF]">
                    {title}
                  </h1>
                ) : null}
                {subtitle ? (
                  <p className="truncate text-[13px] text-[#A6A198]">{subtitle}</p>
                ) : null}
              </div>
            </div>
            {headerRight ? <div className="shrink-0">{headerRight}</div> : null}
          </header>
        ) : null}

        <motion.main
          className="flex-1 flex flex-col"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.main>
      </div>

      <SubtitleBanner />
    </div>
  );
}
