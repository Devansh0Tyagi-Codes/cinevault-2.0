import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useTopRated } from '@/hooks/useTMDB';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import SectionHeader from './SectionHeader';
import PosterCarousel from './PosterCarousel';
import VerdictBadge from '@/components/verdicts/VerdictBadge';

export default function TopRatedSection() {
  const { data, isLoading, isError, error, refetch } = useTopRated();
  const [isExpanded, setIsExpanded] = useState(false);
  const [brokenPosters, setBrokenPosters] = useState<Record<string, boolean>>({});

  const allItems = data?.items || [];
  const podium = allItems.slice(0, 3);
  const rest = allItems.slice(3, isExpanded ? allItems.length : 12);

  return (
    <section
      id="top-rated"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-[#E3E1D7] bg-[#FAF9F5]"
      aria-labelledby="top-rated-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader
          kicker="Hall of Fame · Timeless Cinema"
          title="Top Rated Movies"
          titleId="top-rated-title"
          subtitle="Highest-scored works across film history, curated by enduring critical consensus."
          surface="light"
          viewAllLabel={allItems.length > 3 ? `View All (${allItems.length})` : undefined}
          isExpanded={isExpanded}
          onToggleExpand={
            allItems.length > 3 ? () => setIsExpanded((prev) => !prev) : undefined
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <MediaSkeleton key={i} aspectRatio="16/10" surface="light" />
            ))}
          </div>
        ) : isError ? (
          <ErrorCard
            surface="light"
            title="Failed to Load Top Rated Films"
            message={
              error instanceof Error
                ? error.message
                : 'Unable to query top rated feed.'
            }
            onRetry={() => refetch()}
          />
        ) : (
          <div className="space-y-8">
            {/* Editorial Top-3 Criterion Spotlight Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {podium.map((movie, idx) => (
                <article
                  key={movie.id}
                  className="group relative flex gap-4 p-4 rounded-md bg-[#F3F1E9] border border-[#E3E1D7] hover:border-[#78835C] transition-colors"
                >
                  <Link
                    to={`/${movie.mediaType}/${movie.rawId}`}
                    aria-label={`View details for ${movie.title}`}
                    className="w-24 sm:w-28 aspect-[2/3] shrink-0 rounded-sm overflow-hidden border border-[#E3E1D7] bg-[#E3E1D7]"
                  >
                    <img
                      src={
                        brokenPosters[movie.id] || !movie.posterUrl
                          ? getPlaceholderImageUri(movie.title, 'poster')
                          : movie.posterUrl
                      }
                      alt={`${movie.title} poster`}
                      loading="lazy"
                      onError={() =>
                        setBrokenPosters((prev) => ({ ...prev, [movie.id]: true }))
                      }
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                    />
                  </Link>

                  <div className="flex flex-col justify-between min-w-0 flex-1 py-0.5 space-y-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-editorial italic text-xl font-medium text-[#555F43] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-[#171B18] tabular-nums">
                          <Star className="h-3.5 w-3.5 text-[#78835C] fill-[#78835C]" />
                          <span>{movie.tmdbRating}</span>
                        </span>
                      </div>

                      <Link
                        to={`/${movie.mediaType}/${movie.rawId}`}
                        className="block focus:outline-none focus-visible:underline"
                      >
                        <h3 className="font-editorial text-lg font-medium text-[#171B18] group-hover:text-[#555F43] transition-colors line-clamp-1">
                          {movie.title}
                        </h3>
                      </Link>

                      <p className="text-xs font-sans text-[#555F43] tabular-nums">
                        {movie.year}
                        {movie.genreNames.length > 0
                          ? ` · ${movie.genreNames.slice(0, 2).join(', ')}`
                          : ''}
                      </p>

                      <p className="text-xs font-sans text-[#333B32]/85 line-clamp-2 leading-relaxed">
                        {movie.synopsis}
                      </p>
                    </div>

                    <div className="pt-1">
                      <VerdictBadge
                        tmdbId={movie.rawId}
                        mediaType={movie.mediaType}
                        mediaTitle={movie.title}
                        size="sm"
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Remaining Archival Canon Carousel / Grid when live data returns 4+ entries */}
            {rest.length > 0 && (
              <PosterCarousel
                items={rest}
                surface="light"
                ariaLabel="More Top Rated Movies"
                isExpanded={isExpanded}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
