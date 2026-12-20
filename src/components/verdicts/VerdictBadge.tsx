import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, Plus, Sparkles } from 'lucide-react';
import { useVerdictStore } from '@/stores/verdict-store';
import { VERDICT_PRESETS } from '@/types/verdict';

interface VerdictBadgeProps {
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  mediaTitle: string;
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
  interactive?: boolean;
  hideWhenEmpty?: boolean;
  surface?: 'light' | 'dark';
  className?: string;
}

export default function VerdictBadge({
  tmdbId,
  mediaType,
  mediaTitle,
  size = 'md',
  showCount = true,
  interactive = true,
  hideWhenEmpty = false,
  className = '',
}: VerdictBadgeProps) {
  const prefersReducedMotion = useReducedMotion();
  const { getSummary, openVerdictModal } = useVerdictStore();
  const summary = getSummary(tmdbId, mediaType);

  if (summary.totalVerdicts === 0) {
    if (!interactive || hideWhenEmpty) return null;
    return (
      <motion.button
        type="button"
        onClick={() => openVerdictModal({ tmdbId, mediaType, mediaTitle })}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.03, y: -1 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className={`group/verdict relative overflow-hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-sans font-medium border border-cv-border-strong hover:border-white/35 bg-cv-surface hover:bg-cv-surface-hover text-cv-text-secondary hover:text-cv-text transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring ${className}`}
        title="Be the first to cast a community verdict"
        aria-label={`Cast first verdict for ${mediaTitle}`}
      >
        <Sparkles className="h-3 w-3 text-cv-amber shrink-0" />
        <span className="tracking-wide text-[10px] font-sans font-semibold">CAST VERDICT</span>
        <span className="inline-flex items-center justify-center h-3.5 w-3.5 rounded-full bg-white/10 text-cv-text group-hover/verdict:bg-cv-btn-primary group-hover/verdict:text-white transition-colors">
          <Plus className="h-2.5 w-2.5" />
        </span>
      </motion.button>
    );
  }

  const presetStyle = VERDICT_PRESETS.find((p) => p.tag === summary.topVerdict) || {
    color: 'text-cv-text',
    bg: 'bg-cv-surface',
    border: 'border-cv-border-strong',
    barBg: 'bg-cv-cobalt',
  };

  const sizeClasses =
    size === 'sm'
      ? 'px-2.5 py-1 text-[10px]'
      : size === 'lg'
        ? 'px-3.5 py-1.5 text-xs'
        : 'px-3 py-1 text-[11px]';

  const content = (
    <span
      className={`group/meter relative overflow-hidden inline-flex items-center gap-1.5 rounded-full font-sans font-medium border ${presetStyle.bg} ${presetStyle.border} ${presetStyle.color} ${sizeClasses} ${
        interactive ? 'hover:border-white/40 transition-colors' : ''
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-0 h-[2px] ${presetStyle.barBg || 'bg-cv-cobalt'} opacity-90`}
        style={{ width: `${summary.topVerdictPercentage}%` }}
      />
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${presetStyle.barBg || 'bg-cv-cobalt'}`}
      />
      <span className="font-semibold tabular-nums">{summary.topVerdictPercentage}%</span>
      <span className="uppercase tracking-wider">{summary.topVerdict}</span>
      {showCount && (
        <span className="text-[10px] opacity-75 font-normal tabular-nums">
          ({summary.totalVerdicts})
        </span>
      )}
      {interactive && (
        <ChevronRight className="h-3 w-3 opacity-60 -mr-0.5 transition-transform duration-200 group-hover/meter:translate-x-0.5 group-hover/meter:opacity-100" />
      )}
    </span>
  );

  if (!interactive) {
    return content;
  }

  return (
    <motion.button
      type="button"
      onClick={() => openVerdictModal({ tmdbId, mediaType, mediaTitle })}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.03, y: -1 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className="cursor-pointer text-left rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
      title={`Community Verdict: ${summary.topVerdictPercentage}% say ${summary.topVerdict}. Click to cast your verdict.`}
      aria-label={`Community verdict for ${mediaTitle}: ${summary.topVerdictPercentage}% ${summary.topVerdict}. Click to vote.`}
    >
      {content}
    </motion.button>
  );
}
