import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, User, Clapperboard, Video, PenTool, Sparkles } from 'lucide-react';
import { CastMember, CrewLeadership } from '@/types/details';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import { SkeletonHandoff } from '@/components/motion';

interface CastCarouselProps {
  cast: CastMember[];
  crew: CrewLeadership;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export default function CastCarousel({
  cast,
  crew,
  isLoading = false,
  isError = false,
  onRetry,
}: CastCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleImageError = (castId: number) => {
    setImageErrors((prev) => ({ ...prev, [castId]: true }));
  };

  if (isError) {
    return (
      <section className="py-12 border-b border-cv-border bg-cv-canvas transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorCard
            title="Cast & Crew Information Unavailable"
            message="Failed to retrieve credit information from TMDB services."
            onRetry={onRetry}
          />
        </div>
      </section>
    );
  }

  const hasCrew =
    crew.directors.length > 0 ||
    crew.writers.length > 0 ||
    crew.cinematographers.length > 0 ||
    crew.creators.length > 0;

  return (
    <section
      id="cast-and-crew"
      className="py-14 border-b border-cv-border bg-cv-canvas transition-colors duration-300"
      aria-labelledby="cast-crew-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-cv-border">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-cv-accent uppercase tracking-wider">
              <User className="h-3.5 w-3.5" />
              <span>PRODUCTION CREDITS // THE ENSEMBLE</span>
            </div>
            <h2
              id="cast-crew-heading"
              className="font-editorial text-2xl sm:text-3xl font-medium text-cv-text tracking-tight mt-1"
            >
              Cast & Crew Leadership
            </h2>
          </div>

          {/* Carousel Arrows */}
          {!isLoading && cast.length > 4 && (
            <div className="hidden sm:flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleScroll('left')}
                className="p-2 rounded-lg bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent text-cv-text transition-colors cursor-pointer"
                aria-label="Scroll cast carousel left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll('right')}
                className="p-2 rounded-lg bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent text-cv-text transition-colors cursor-pointer"
                aria-label="Scroll cast carousel right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <SkeletonHandoff
          isLoading={isLoading}
          contentKey={`cast-${cast.length}`}
          skeleton={
            <div
              className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4"
              aria-label="Loading cast and crew"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <MediaSkeleton key={i} aspectRatio="3/4" className="w-full h-48 rounded-xl" />
              ))}
            </div>
          }
        >
          <div className="space-y-8">
            {/* Crew Leadership Highlights */}
            {hasCrew && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {crew.directors.length > 0 && (
                  <div className="p-4 rounded-xl bg-cv-card border border-cv-border space-y-1 shadow-cv-subtle text-cv-text">
                    <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-cv-accent uppercase tracking-wider">
                      <Clapperboard className="h-3.5 w-3.5 text-cv-accent" />
                      <span>Director{crew.directors.length > 1 ? 's' : ''}</span>
                    </div>
                    <p className="font-sans text-sm font-bold text-cv-text truncate">
                      {crew.directors.join(', ')}
                    </p>
                  </div>
                )}

                {crew.creators.length > 0 && (
                  <div className="p-4 rounded-xl bg-cv-card border border-cv-border space-y-1 shadow-cv-subtle text-cv-text">
                    <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-cv-accent uppercase tracking-wider">
                      <Sparkles className="h-3.5 w-3.5 text-cv-accent" />
                      <span>Creator{crew.creators.length > 1 ? 's' : ''}</span>
                    </div>
                    <p className="font-sans text-sm font-bold text-cv-text truncate">
                      {crew.creators.join(', ')}
                    </p>
                  </div>
                )}

                {crew.writers.length > 0 && (
                  <div className="p-4 rounded-xl bg-cv-card border border-cv-border space-y-1 shadow-cv-subtle text-cv-text">
                    <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-cv-accent uppercase tracking-wider">
                      <PenTool className="h-3.5 w-3.5 text-cv-accent" />
                      <span>Screenplay / Writer{crew.writers.length > 1 ? 's' : ''}</span>
                    </div>
                    <p className="font-sans text-sm font-bold text-cv-text truncate">
                      {crew.writers.join(', ')}
                    </p>
                  </div>
                )}

                {crew.cinematographers.length > 0 && (
                  <div className="p-4 rounded-xl bg-cv-card border border-cv-border space-y-1 shadow-cv-subtle text-cv-text">
                    <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-cv-accent uppercase tracking-wider">
                      <Video className="h-3.5 w-3.5 text-cv-accent" />
                      <span>Cinematography</span>
                    </div>
                    <p className="font-sans text-sm font-bold text-cv-text truncate">
                      {crew.cinematographers.join(', ')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Cast Carousel Reel */}
            {cast.length > 0 ? (
              <div
                ref={scrollRef}
                className="flex items-stretch space-x-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-none"
                tabIndex={0}
                role="region"
                aria-label="Ensemble Cast Carousel"
              >
                {cast.map((actor) => {
                  const hasError = imageErrors[actor.id];
                  const profileSrc =
                    hasError || !actor.profileUrl
                      ? getPlaceholderImageUri(actor.name, 'profile')
                      : actor.profileUrl;

                  return (
                    <div
                      key={`${actor.id}-${actor.character}`}
                      className="w-36 sm:w-44 shrink-0 snap-start flex flex-col rounded-xl bg-cv-card border border-cv-border overflow-hidden hover:border-cv-accent/70 shadow-cv-subtle hover:-translate-y-0.5 transition-all duration-300 text-cv-text"
                    >
                      {/* Portrait Media Frame */}
                      <div className="relative aspect-[3/4] w-full bg-cv-surface overflow-hidden">
                        <img
                          src={profileSrc}
                          alt={actor.name}
                          onError={() => handleImageError(actor.id)}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.04]"
                        />
                      </div>

                      {/* Actor & Character Names */}
                      <div className="p-3 flex flex-col justify-between flex-1 bg-cv-card space-y-1">
                        <h4 className="font-sans text-xs sm:text-sm font-bold text-cv-text line-clamp-1">
                          {actor.name}
                        </h4>
                        <p className="text-[11px] font-mono text-cv-text-muted line-clamp-2">
                          {actor.character || 'Role Uncredited'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-cv-card border border-cv-border text-center text-xs font-mono text-cv-text-secondary">
                [ CAST INFORMATION HAS NOT BEEN PUBLISHED FOR THIS TITLE ]
              </div>
            )}
          </div>
        </SkeletonHandoff>
      </div>
    </section>
  );
}
