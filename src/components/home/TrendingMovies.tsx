import { useState } from 'react';
import { useTrendingMovies } from '@/hooks/useTMDB';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import SectionHeader from './SectionHeader';
import PosterCarousel from './PosterCarousel';

export default function TrendingMovies() {
  const { data, isLoading, isError, error, refetch } = useTrendingMovies('week');
  const [isExpanded, setIsExpanded] = useState(false);

  const allItems = data?.items || [];
  const visibleItems = isExpanded ? allItems : allItems.slice(0, 12);

  return (
    <section
      id="trending"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-cv-border bg-cv-canvas-alt transition-colors duration-300"
      aria-labelledby="trending-movies-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeader
          kicker="Global Pulse · Weekly Interest"
          title="Trending Now"
          titleId="trending-movies-title"
          subtitle="The most-watched and discussed theatrical and streaming films of the week."
          surface="light"
          viewAllLabel={`View All (${allItems.length})`}
          isExpanded={isExpanded}
          onToggleExpand={
            allItems.length > 0 ? () => setIsExpanded((prev) => !prev) : undefined
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <MediaSkeleton key={i} aspectRatio="2/3" surface="light" />
            ))}
          </div>
        ) : isError ? (
          <ErrorCard
            surface="light"
            title="Failed to Load Trending Now"
            message={
              error instanceof Error
                ? error.message
                : 'Unable to query trending feed.'
            }
            onRetry={() => refetch()}
          />
        ) : (
          <PosterCarousel
            items={visibleItems}
            surface="light"
            showRank={true}
            ariaLabel="Trending Now Movies"
            isExpanded={isExpanded}
          />
        )}
      </div>
    </section>
  );
}
