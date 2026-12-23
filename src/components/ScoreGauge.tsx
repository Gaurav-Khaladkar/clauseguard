export function ScoreGauge({ score, label }: { score: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeColor =
    clamped < 50 ? "#DC2626" : clamped < 78 ? "#D97706" : "#16A34A";
  const badgeClasses =
    clamped < 50
      ? "bg-red-50 text-red-700 border-red-200"
      : clamped < 78
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-14 w-14 shrink-0">
        <svg viewBox="0 0 64 64" className="h-14 w-14 -rotate-90">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="6"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-bold leading-none text-slate-900">
            {clamped}
          </span>
          <span className="text-[9px] font-medium text-slate-400">/100</span>
        </div>
      </div>
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Fairness Score
        </div>
        <span
          className={`mt-1 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses}`}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
