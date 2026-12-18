import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useTopRated } from '@/hooks/useTMDB';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import { SkeletonHandoff, VelocityTiltCard } from '@/components/motion';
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
      className="scroll-mt-16 py-12 sm:py-16 border-b border-cv-border bg-cv-canvas-alt transition-colors duration-300"
      aria-labelledby="top-rated-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader
          kicker="Hall of Fame · Timeless Cinema"
          title="Top Rated Movies"
          titleId="top-rated-title"
          subtitle="Highest-scored works across film history, curated by enduring critical consensus."
          viewAllLabel={allItems.length > 3 ? `View All (${allItems.length})` : undefined}
          isExpanded={isExpanded}
          onToggleExpand={
            allItems.length > 3 ? () => setIsExpanded((prev) => !prev) : undefined
          }
        />

        {isError ? (
          <ErrorCard
            title="Failed to Load Top Rated Films"
            message={
              error instanceof Error
                ? error.message
                : 'Unable to query top rated feed.'
            }
            onRetry={() => refetch()}
          />
        ) : (
          <SkeletonHandoff
            isLoading={isLoading}
            contentKey="top-rated-content"
            skeleton={
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <MediaSkeleton key={i} aspectRatio="16/10" />
                ))}
              </div>
            }
          >
            <div className="space-y-8">
              {/* Editorial Top-3 Criterion Spotlight Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {podium.map((movie, idx) => (
                  <VelocityTiltCard key={movie.id} maxTilt={5} className="rounded-xl">
                    <article className="group relative flex gap-4 p-4 rounded-xl bg-cv-card border border-cv-border hover:border-cv-accent/70 transition-colors shadow-cv-subtle">
                      <Link
                        to={`/${movie.mediaType}/${movie.rawId}`}
                        aria-label={`View details for ${movie.title}`}
                        className="w-24 sm:w-28 aspect-[2/3] shrink-0 rounded-lg overflow-hidden border border-cv-border bg-cv-surface"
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
                          className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                        />
                      </Link>

                      <div className="flex flex-col justify-between min-w-0 flex-1 py-0.5 space-y-2">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-editorial italic text-xl font-medium text-cv-accent tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-cv-text tabular-nums">
                              <Star className="h-3.5 w-3.5 text-cv-accent fill-cv-accent" />
                              <span>{movie.tmdbRating}</span>
                            </span>
                          </div>

                          <Link
                            to={`/${movie.mediaType}/${movie.rawId}`}
                            className="block focus:outline-none focus-visible:underline"
                          >
                            <h3 className="font-editorial text-lg font-medium text-cv-text group-hover:text-cv-accent transition-colors line-clamp-1">
                              {movie.title}
                            </h3>
                          </Link>

                          <p className="text-xs font-sans text-cv-text-muted tabular-nums">
                            {movie.year}
                            {movie.genreNames.length > 0
                              ? ` · ${movie.genreNames.slice(0, 2).join(', ')}`
                              : ''}
                          </p>

                          <p className="text-xs font-sans text-cv-text-secondary line-clamp-2 leading-relaxed">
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
                  </VelocityTiltCard>
                ))}
              </div>

              {/* Remaining Archival Canon Carousel / Grid */}
              {rest.length > 0 && (
                <PosterCarousel
                  items={rest}
                  ariaLabel="More Top Rated Movies"
                  isExpanded={isExpanded}
                />
              )}
            </div>
          </SkeletonHandoff>
        )}
      </div>
    </section>
  );
}
