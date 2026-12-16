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
      <div className={`text-xs text-[#555F43] font-sans py-2 ${className}`}>
        No community verdicts cast yet. Be the first to review.
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Stacked Distribution Bar */}
      <div className="h-2 w-full rounded-full bg-[#E3E1D7] overflow-hidden flex border border-[#E3E1D7]">
        {breakdown.map((item) => {
          const preset = VERDICT_PRESETS.find((p) => p.tag === item.verdict);
          const barBg = preset ? preset.color.replace('text-', 'bg-') : 'bg-[#555F43]';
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

      {/* Individual Breakdown List */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-sans">
        {breakdown.map((item) => {
          const preset = VERDICT_PRESETS.find((p) => p.tag === item.verdict) || {
            color: 'text-[#171B18]',
            bg: 'bg-[#F3F1E9]',
            border: 'border-[#E3E1D7]',
          };
          return (
            <div
              key={item.verdict}
              className={`px-2.5 py-2 rounded border ${preset.bg} ${preset.border} flex items-center justify-between gap-2`}
            >
              <span className={`font-medium truncate ${preset.color}`}>{item.verdict}</span>
              <div className="flex items-center space-x-1 text-[#555F43] shrink-0 tabular-nums">
                <span className="font-semibold text-[#171B18]">{item.percentage}%</span>
                <span className="text-[11px]">({item.count})</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
