import { ExternalLink, Film } from 'lucide-react';
import { VideoTrailer } from '@/types/details';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';

interface TrailerPlayerProps {
  primaryTrailer: VideoTrailer | null;
  title: string;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export default function TrailerPlayer({
  primaryTrailer,
  title,
  isLoading = false,
  isError = false,
  onRetry,
}: TrailerPlayerProps) {
  if (isLoading) {
    return (
      <section
        id="trailer-section"
        className="scroll-mt-16 sm:scroll-mt-20 py-14 border-b border-[#6D8795] bg-[#385665]"
        aria-label="Loading trailer player"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="h-6 w-56 bg-white/20 rounded animate-pulse" />
          <MediaSkeleton aspectRatio="16/9" className="w-full max-w-4xl mx-auto h-72 sm:h-96 rounded-2xl" />
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section
        id="trailer-section"
        className="scroll-mt-16 sm:scroll-mt-20 py-14 border-b border-[#6D8795] bg-[#385665]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorCard
            title="Trailer Stream Unavailable"
            message="Failed to retrieve trailer links from TMDB services."
            onRetry={onRetry}
          />
        </div>
      </section>
    );
  }

  const trailer = primaryTrailer;

  return (
    <section
      id="trailer-section"
      className="scroll-mt-16 sm:scroll-mt-20 py-14 border-b border-[#6D8795] bg-[#385665]"
      aria-labelledby="trailer-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#6D8795]">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#C4D2D9] uppercase tracking-wider">
              <Film className="h-3.5 w-3.5" />
              <span>OFFICIAL CINEMATIC TRAILER // HIGH DEFINITION</span>
            </div>
            <h2
              id="trailer-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1"
            >
              Motion Picture Preview
            </h2>
          </div>

          {trailer && (
            <a
              href={`https://www.youtube.com/watch?v=${trailer.key}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-white hover:bg-[#E1E9ED] text-[#304957] font-mono text-xs font-bold transition-all shadow-subtle cursor-pointer self-start sm:self-auto"
              aria-label={`Watch ${trailer.name} directly on YouTube`}
            >
              <span>WATCH ON YOUTUBE</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* Dynamic Trailer Player or Clean Unavailable State */}
        {trailer ? (
          <div className="space-y-4">
            {/* 16:9 Aspect Ratio Frame Container (strictly youtube-nocookie, no autoplay, isolated stacking) */}
            <div className="relative z-0 isolate aspect-video w-full max-w-5xl mx-auto rounded-2xl overflow-hidden border border-[#6D8795] bg-[#385665] shadow-card">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}?rel=0&modestbranding=1`}
                title={`${title} — ${trailer.name}`}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>

            {/* Single Trailer Details Strip (No multiple-video clip selector) */}
            <div className="max-w-5xl mx-auto flex items-center justify-between p-4 rounded-xl bg-[#446879] border border-[#6D8795] shadow-subtle">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded bg-white text-[#304957] font-mono font-bold text-[10px] uppercase tracking-wider shadow-subtle">
                    {trailer.isOfficial ? 'OFFICIAL TRAILER' : 'TRAILER'}
                  </span>
                  <span className="text-[11px] font-mono text-[#C4D2D9]">
                    YouTube • High Definition
                  </span>
                </div>
                <h4 className="font-display text-sm font-bold text-white pt-1">
                  {trailer.name}
                </h4>
              </div>
            </div>
          </div>
        ) : (
          /* Clean & Simple Trailer Unavailable State */
          <div className="relative aspect-video w-full max-w-4xl mx-auto rounded-2xl border border-dashed border-[#6D8795] bg-[#385665]/60 flex flex-col items-center justify-center p-8 text-center space-y-4 shadow-subtle">
            <div className="p-4 rounded-full bg-white/10 border border-white/20 text-[#C4D2D9]">
              <Film className="h-8 w-8 text-white" />
            </div>
            <div className="space-y-1.5 max-w-md">
              <h3 className="font-display text-lg font-bold text-white">
                Trailer Unavailable
              </h3>
              <p className="font-mono text-xs text-[#E1E9ED] leading-relaxed">
                No official trailer is currently available for <strong className="text-white">{title}</strong>.
              </p>
            </div>
            <span className="px-3 py-1 rounded-md bg-[#446879] border border-[#6D8795] font-mono text-[10px] text-[#C4D2D9] tracking-wider uppercase">
              STATUS: TRAILER UNLISTED
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
