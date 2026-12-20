import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { useTrendingMovies } from '@/hooks/useTMDB';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import SectionHeader from './SectionHeader';
import PosterCarousel from './PosterCarousel';

export default function TrendingMovies() {
  const { data, isLoading, isError, error, refetch } = useTrendingMovies('week');
  const [isExpanded, setIsExpanded] = useState(false);
  const [brokenBackdrops, setBrokenBackdrops] = useState<Record<string, boolean>>({});

  const allItems = data?.items || [];
  const visibleItems = isExpanded ? allItems : allItems.slice(0, 12);
  const leadPair = visibleItems.slice(0, 2);

  return (
    <section
      id="trending"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-cv-border bg-cv-canvas"
      aria-labelledby="trending-movies-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeader
          kicker="Global Pulse · Weekly Index"
          title="Trending Now"
          titleId="trending-movies-title"
          subtitle="Most-discussed theatrical and streaming releases driving global audience attention."
          viewAllLabel={`View All (${allItems.length})`}
          isExpanded={isExpanded}
          onToggleExpand={
            allItems.length > 0 ? () => setIsExpanded((prev) => !prev) : undefined
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <MediaSkeleton key={i} aspectRatio="2/3" />
            ))}
          </div>
        ) : isError ? (
          <ErrorCard
            title="Failed to Load Trending Now"
            message={
              error instanceof Error
                ? error.message
                : 'Unable to query trending feed.'
            }
            onRetry={() => refetch()}
          />
        ) : (
          <div className="space-y-6">
            {/* 21st.dev Widescreen Bento Lead Duo (Desktop view when collapsed) */}
            {!isExpanded && leadPair.length >= 2 && (
              <div className="hidden lg:grid grid-cols-2 gap-4">
                {leadPair.map((item, idx) => {
                  const backdropSrc =
                    brokenBackdrops[item.id] || !item.backdropUrl
                      ? getPlaceholderImageUri(item.title, 'backdrop')
                      : item.backdropUrl;

                  return (
                    <Link
                      key={`lead-${item.id}`}
                      to={`/${item.mediaType}/${item.rawId}`}
                      className="group relative aspect-[16/8.2] rounded-2xl overflow-hidden border border-cv-border hover:border-cv-border-strong bg-cv-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
                    >
                      <img
                        src={backdropSrc}
                        alt={`${item.title} featured frame`}
                        loading="lazy"
                        onError={() =>
                          setBrokenBackdrops((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover object-center opacity-70 group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/15"
                      />
                      <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md font-sans text-[11px] font-semibold text-white">
                          #{idx + 1} Trending
                        </span>
                        {item.tmdbRating > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-md font-sans text-[11px] font-semibold text-white tabular-nums">
                            <Star className="h-3 w-3 text-cv-amber fill-cv-amber" />
                            <span>{item.tmdbRating}</span>
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                        <div className="min-w-0 space-y-1">
                          <h3 className="font-display text-xl font-semibold tracking-tight text-white truncate">
                            {item.title}
                          </h3>
                          <p className="text-xs font-sans text-cv-text-secondary line-clamp-1">
                            {item.year} · {item.genreNames.slice(0, 2).join(' · ') || item.synopsis}
                          </p>
                        </div>
                        <span className="h-8 w-8 rounded-full bg-white/10 group-hover:bg-white group-hover:text-black border border-white/20 flex items-center justify-center shrink-0 transition-colors">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            <PosterCarousel
              items={visibleItems}
              showRank={true}
              ariaLabel="Trending Now Movies"
              isExpanded={isExpanded}
            />
          </div>
        )}
      </div>
    </section>
  );
}
