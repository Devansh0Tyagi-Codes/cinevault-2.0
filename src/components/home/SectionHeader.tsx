import { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

interface SectionHeaderProps {
  kicker: string;
  title: string;
  titleId: string;
  subtitle?: string;
  surface?: 'light' | 'dark';
  action?: ReactNode;
  viewAllLabel?: string;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export default function SectionHeader({
  kicker,
  title,
  titleId,
  subtitle,
  action,
  viewAllLabel = 'View All',
  isExpanded = false,
  onToggleExpand,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-cv-border">
      <div className="space-y-1.5 min-w-0">
        <span className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-cv-cobalt shrink-0" aria-hidden="true" />
          <span>{kicker}</span>
        </span>

        <h2
          id={titleId}
          className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] leading-[1.15] text-cv-text"
        >
          {title}
        </h2>

        {subtitle && (
          <p className="font-sans text-xs sm:text-sm max-w-2xl leading-relaxed text-cv-text-secondary">
            {subtitle}
          </p>
        )}
      </div>

      {(action || onToggleExpand) && (
        <div className="flex items-center gap-3 shrink-0 self-start sm:self-end">
          {action}
          {onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cv-card hover:bg-cv-surface border border-cv-border hover:border-cv-border-strong text-xs font-sans font-medium text-cv-text-secondary hover:text-cv-text transition-colors cursor-pointer"
            >
              <span>{isExpanded ? 'Show Carousel' : viewAllLabel}</span>
              <ChevronRight
                className={`h-3.5 w-3.5 transition-transform duration-200 text-cv-text-muted ${
                  isExpanded ? 'rotate-90' : ''
                }`}
              />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
