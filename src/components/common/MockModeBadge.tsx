import { Info } from 'lucide-react';

interface MockModeBadgeProps {
  className?: string;
}

export default function MockModeBadge({ className = '' }: MockModeBadgeProps) {
  return (
    <div
      className={`p-3.5 rounded-xl bg-cv-surface/90 backdrop-blur-sm border border-cv-border flex items-start space-x-3 text-xs text-cv-text-secondary ${className}`}
      role="status"
      aria-live="polite"
    >
      <Info className="h-4 w-4 text-cv-accent shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p className="font-sans text-[11px] font-semibold tracking-[0.12em] text-cv-text uppercase flex items-center space-x-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cv-accent" />
          <span>ARCHIVAL DEMO // MOCK MODE ACTIVE</span>
        </p>
        <p className="text-xs text-cv-text-secondary leading-relaxed font-sans">
          Displaying verified static demonstration records. Supply a TMDB API Key in{' '}
          <code className="bg-cv-card px-1.5 py-0.5 rounded text-cv-accent font-mono text-[11px] border border-cv-border">
            VITE_TMDB_API_KEY
          </code>{' '}
          within <code className="bg-cv-card px-1.5 py-0.5 rounded text-cv-accent font-mono text-[11px] border border-cv-border">.env</code> to stream live data.
        </p>
      </div>
    </div>
  );
}
