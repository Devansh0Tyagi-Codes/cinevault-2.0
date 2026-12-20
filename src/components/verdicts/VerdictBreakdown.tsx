import { VerdictBreakdownItem, VERDICT_PRESETS } from '@/types/verdict';

interface VerdictBreakdownProps {
  breakdown: VerdictBreakdownItem[];
  totalVerdicts: number;
  className?: string;
}

export default function VerdictBreakdown({
  breakdown,
  totalVerdicts,
  className = '',
}: VerdictBreakdownProps) {
  if (totalVerdicts === 0 || breakdown.length === 0) {
    return (
      <div className={`text-xs text-cv-text-muted font-sans py-2 ${className}`}>
        No community verdicts cast yet. Be the first to review.
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Stacked OKLCH Spectrum Meter */}
      <div className="h-2 w-full rounded-full bg-cv-surface overflow-hidden flex border border-cv-border">
        {breakdown.map((item) => {
          const preset = VERDICT_PRESETS.find((p) => p.tag === item.verdict);
          const barBg = preset?.barBg || 'bg-cv-cobalt';
          return (
            <div
              key={item.verdict}
              style={{ width: `${item.percentage}%` }}
              className={`${barBg} h-full transition-all duration-500`}
              title={`${item.verdict}: ${item.percentage}% (${item.count} votes)`}
            />
          );
        })}
      </div>

      {/* Individual Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-sans">
        {breakdown.map((item) => {
          const preset = VERDICT_PRESETS.find((p) => p.tag === item.verdict) || {
            color: 'text-cv-text',
            bg: 'bg-cv-surface',
            border: 'border-cv-border',
          };
          return (
            <div
              key={item.verdict}
              className={`px-2.5 py-2 rounded-lg border ${preset.bg} ${preset.border} flex items-center justify-between gap-2`}
            >
              <span className={`font-medium truncate ${preset.color}`}>{item.verdict}</span>
              <div className="flex items-center space-x-1 text-cv-text-muted shrink-0 tabular-nums font-mono text-[11px]">
                <span className="font-semibold text-cv-text">{item.percentage}%</span>
                <span>({item.count})</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
