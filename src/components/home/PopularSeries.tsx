import { useState } from 'react';
import { usePopularSeries } from '@/hooks/useTMDB';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import SectionHeader from './SectionHeader';
import PosterCarousel from './PosterCarousel';

export default function PopularSeries() {
  const { data, isLoading, isError, error, refetch } = usePopularSeries();
  const [isExpanded, setIsExpanded] = useState(false);

  const allItems = data?.items || [];
  const visibleItems = isExpanded ? allItems : allItems.slice(0, 12);

  return (
    <section
      id="series"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-[#333B32] bg-[#242C25]"
      aria-labelledby="popular-tv-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeader
          kicker="Episodic Television · Acclaimed Series"
          title="Popular TV Shows"
          titleId="popular-tv-title"
          subtitle="Long-form storytelling and prestige television series trending worldwide."
          surface="dark"
          viewAllLabel={`View All (${allItems.length})`}
          isExpanded={isExpanded}
          onToggleExpand={
            allItems.length > 0 ? () => setIsExpanded((prev) => !prev) : undefined
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <MediaSkeleton key={i} aspectRatio="2/3" surface="dark" />
            ))}
          </div>
        ) : isError ? (
          <ErrorCard
            surface="dark"
            title="Failed to Load Series"
            message={
              error instanceof Error ? error.message : 'Unable to query TV feed.'
            }
            onRetry={() => refetch()}
          />
        ) : (
          <PosterCarousel
            items={visibleItems}
            surface="dark"
            badgeLabel="Series"
            ariaLabel="Popular TV Shows"
            isExpanded={isExpanded}
          />
        )}
      </div>
    </section>
  );
}
