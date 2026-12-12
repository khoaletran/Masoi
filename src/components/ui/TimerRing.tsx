export function TimerRing({
  secondsRemaining,
  totalSeconds,
  label,
}: {
  secondsRemaining: number;
  totalSeconds: number;
  label?: string;
}) {
  const safeTotal = Math.max(1, totalSeconds);
  const clamped = Math.max(0, Math.min(safeTotal, secondsRemaining));
  const progress = clamped / safeTotal;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  const formatted =
    mins > 0
      ? `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${String(secs).padStart(2, '0')}s`;

  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="relative h-14 w-14 flex items-center justify-center">
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#282E3D"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#C9A66B"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-300"
          />
        </svg>
        <span className="absolute text-xs font-bold tabular-nums text-[#EDE6D8]">{formatted}</span>
      </div>
      {label ? <span className="text-xs text-[#9EA5B3]">{label}</span> : null}
    </div>
  );
}
