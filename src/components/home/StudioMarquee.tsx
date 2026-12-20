import { Link } from 'react-router-dom';
import { Film, Globe2, Sparkles, Star, Tv } from 'lucide-react';
import { useUIStore } from '@/stores/ui-store';

/**
 * StudioMarquee — Subtle 21st.dev-inspired continuous horizontal studio bar
 * providing live region awareness and quick discovery anchors between bands.
 */
export default function StudioMarquee() {
  const preferredRegion = useUIStore((state) => state.preferredRegion);

  const items = [
    { label: `Regional Feed: ${preferredRegion}`, to: '/#calendar', icon: Globe2, dot: 'bg-cv-cobalt' },
    { label: 'Weekly Trending Spotlight', to: '/#trending', icon: Sparkles, dot: 'bg-cv-amber' },
    { label: 'Genre Mood Index', to: '/#genres', icon: Film, dot: 'bg-cv-text-muted' },
    { label: 'Acclaimed Television', to: '/#series', icon: Tv, dot: 'bg-cv-cobalt' },
    { label: 'Top Rated Canon', to: '/#top-rated', icon: Star, dot: 'bg-cv-amber' },
    { label: 'Community Verdicts & 1–10 Reviews', to: '/#verdicts', icon: Sparkles, dot: 'bg-emerald-500' },
  ];

  const trackItems = [...items, ...items];

  return (
    <div
      className="cv-marquee-group border-b border-cv-border bg-cv-card overflow-hidden select-none"
      aria-label="Discovery quick index ticker"
    >
      <div className="cv-marquee-track py-2.5 flex items-center">
        {trackItems.map((entry, idx) => {
          const Icon = entry.icon;
          return (
            <Link
              key={`${entry.label}-${idx}`}
              to={entry.to}
              tabIndex={idx >= items.length ? -1 : undefined}
              aria-hidden={idx >= items.length ? true : undefined}
              className="inline-flex items-center gap-2 px-5 text-[11px] font-sans font-medium text-cv-text-secondary hover:text-cv-text transition-colors shrink-0 border-r border-cv-border/60"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${entry.dot}`} aria-hidden="true" />
              <Icon className="h-3 w-3 text-cv-text-muted" aria-hidden="true" />
              <span>{entry.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
