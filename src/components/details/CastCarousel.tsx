import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, User, Clapperboard, Video, PenTool, Sparkles } from 'lucide-react';
import { CastMember, CrewLeadership } from '@/types/details';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';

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

  if (isLoading) {
    return (
      <section className="py-12 border-b border-[#6D8795] bg-[#446879]" aria-label="Loading cast and crew">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="h-6 w-48 bg-white/20 rounded animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <MediaSkeleton key={i} aspectRatio="3/4" className="w-full h-48 rounded-xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="py-12 border-b border-[#6D8795] bg-[#446879]">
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
      className="py-14 border-b border-[#6D8795] bg-[#446879]"
      aria-labelledby="cast-crew-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#6D8795]">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#C4D2D9] uppercase tracking-wider">
              <User className="h-3.5 w-3.5" />
              <span>PRODUCTION CREDITS // THE ENSEMBLE</span>
            </div>
            <h2
              id="cast-crew-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1"
            >
              Cast & Crew Leadership
            </h2>
          </div>

          {/* Carousel Arrows */}
          {cast.length > 4 && (
            <div className="hidden sm:flex items-center space-x-2">
              <button
                onClick={() => handleScroll('left')}
                className="p-2 rounded-lg bg-[#527789] hover:bg-[#446879] border border-[#6D8795] text-white transition-colors cursor-pointer shadow-subtle"
                aria-label="Scroll cast carousel left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleScroll('right')}
                className="p-2 rounded-lg bg-[#527789] hover:bg-[#446879] border border-[#6D8795] text-white transition-colors cursor-pointer shadow-subtle"
                aria-label="Scroll cast carousel right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Crew Leadership Highlights */}
        {hasCrew && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Directors */}
            {crew.directors.length > 0 && (
              <div className="p-4 rounded-xl bg-white border border-[#DEDFDC] space-y-1 shadow-card text-[#202020]">
                <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-[#304957] uppercase tracking-wider">
                  <Clapperboard className="h-3.5 w-3.5 text-[#304957]" />
                  <span>Director{crew.directors.length > 1 ? 's' : ''}</span>
                </div>
                <p className="font-display text-sm font-bold text-[#202020] truncate">
                  {crew.directors.join(', ')}
                </p>
              </div>
            )}

            {/* Creators / Showrunners */}
            {crew.creators.length > 0 && (
              <div className="p-4 rounded-xl bg-white border border-[#DEDFDC] space-y-1 shadow-card text-[#202020]">
                <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-[#304957] uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5 text-[#304957]" />
                  <span>Creator{crew.creators.length > 1 ? 's' : ''}</span>
                </div>
                <p className="font-display text-sm font-bold text-[#202020] truncate">
                  {crew.creators.join(', ')}
                </p>
              </div>
            )}

            {/* Writers / Screenplay */}
            {crew.writers.length > 0 && (
              <div className="p-4 rounded-xl bg-white border border-[#DEDFDC] space-y-1 shadow-card text-[#202020]">
                <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-[#304957] uppercase tracking-wider">
                  <PenTool className="h-3.5 w-3.5 text-[#304957]" />
                  <span>Screenplay / Writer{crew.writers.length > 1 ? 's' : ''}</span>
                </div>
                <p className="font-display text-sm font-bold text-[#202020] truncate">
                  {crew.writers.join(', ')}
                </p>
              </div>
            )}

            {/* Cinematographers */}
            {crew.cinematographers.length > 0 && (
              <div className="p-4 rounded-xl bg-white border border-[#DEDFDC] space-y-1 shadow-card text-[#202020]">
                <div className="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-[#304957] uppercase tracking-wider">
                  <Video className="h-3.5 w-3.5 text-[#304957]" />
                  <span>Cinematography</span>
                </div>
                <p className="font-display text-sm font-bold text-[#202020] truncate">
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
                  className="w-36 sm:w-44 shrink-0 snap-start flex flex-col rounded-xl bg-white border border-[#DEDFDC] overflow-hidden hover:border-[#6D8795] shadow-card hover:shadow-card-hover transition-all duration-300 text-[#202020]"
                >
                  {/* Portrait Media Frame */}
                  <div className="relative aspect-[3/4] w-full bg-[#F4F4F1] overflow-hidden">
                    <img
                      src={profileSrc}
                      alt={actor.name}
                      onError={() => handleImageError(actor.id)}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.04]"
                    />
                  </div>

                  {/* Actor & Character Names */}
                  <div className="p-3 flex flex-col justify-between flex-1 bg-white space-y-1">
                    <h4 className="font-display text-xs sm:text-sm font-bold text-[#202020] line-clamp-1">
                      {actor.name}
                    </h4>
                    <p className="text-[11px] font-mono text-[#686868] line-clamp-2">
                      {actor.character || 'Role Uncredited'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 rounded-xl bg-white/10 border border-[#6D8795] text-center text-xs font-mono text-[#E1E9ED]">
            [ CAST INFORMATION HAS NOT BEEN PUBLISHED FOR THIS TITLE ]
          </div>
        )}
      </div>
    </section>
  );
}
