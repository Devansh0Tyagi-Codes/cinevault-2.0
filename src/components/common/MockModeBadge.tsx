import { Info } from 'lucide-react';

interface MockModeBadgeProps {
  className?: string;
}

export default function MockModeBadge({ className = '' }: MockModeBadgeProps) {
  return (
    <div
      className={`p-3.5 rounded-md bg-[#242C25] border border-[#333B32] flex items-start space-x-3 text-xs text-[#E3E1D7] ${className}`}
      role="status"
      aria-live="polite"
    >
      <Info className="h-4 w-4 text-[#A5AE83] shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p className="font-sans text-[11px] font-semibold tracking-[0.12em] text-[#FAF9F5] uppercase flex items-center space-x-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A5AE83]" />
          <span>ARCHIVAL DEMO // MOCK MODE ACTIVE</span>
        </p>
        <p className="text-xs text-[#E3E1D7]/90 leading-relaxed font-sans">
          Displaying verified static demonstration records. Supply a TMDB API Key in{' '}
          <code className="bg-[#171B18] px-1.5 py-0.5 rounded text-[#A5AE83] font-mono text-[11px] border border-[#333B32]">
            VITE_TMDB_API_KEY
          </code>{' '}
          within <code className="bg-[#171B18] px-1.5 py-0.5 rounded text-[#A5AE83] font-mono text-[11px] border border-[#333B32]">.env</code> to stream live data.
        </p>
      </div>
    </div>
  );
}
