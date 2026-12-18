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
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-4 h-px bg-cv-accent"
            aria-hidden="true"
          />
          <span className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-cv-accent">
            {kicker}
          </span>
        </div>

        <h2
          id={titleId}
          className="font-editorial text-2xl sm:text-3xl lg:text-[2rem] font-medium tracking-[-0.015em] leading-[1.15] text-cv-text"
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
              className="inline-flex items-center gap-1 text-xs font-sans font-medium tracking-wide transition-colors cursor-pointer py-1 border-b text-cv-text-secondary hover:text-cv-text border-transparent hover:border-cv-accent"
            >
              <span>{isExpanded ? 'Show Carousel' : viewAllLabel}</span>
              <ChevronRight
                className={`h-3.5 w-3.5 transition-transform duration-200 text-cv-accent ${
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
