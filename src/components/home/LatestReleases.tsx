import { useState } from 'react';
import { useNowPlayingMovies } from '@/hooks/useTMDB';
import { useUIStore } from '@/stores/ui-store';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import { SkeletonHandoff } from '@/components/motion';
import SectionHeader from './SectionHeader';
import PosterCarousel from './PosterCarousel';

export default function LatestReleases() {
  const preferredRegion = useUIStore((state) => state.preferredRegion);
  const { data, isLoading, isError, error, refetch } = useNowPlayingMovies(preferredRegion);
  const [isExpanded, setIsExpanded] = useState(false);

  const allItems = data?.items || [];
  const visibleItems = isExpanded ? allItems : allItems.slice(0, 12);

  return (
    <section
      id="latest-releases"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-cv-border bg-cv-canvas-alt transition-colors duration-300"
      aria-labelledby="latest-releases-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeader
          kicker={
            data?.isMockMode
              ? 'Demonstration Schedule · Now Playing'
              : `In Theatres · ${preferredRegion} Schedule`
          }
          title="Latest Releases"
          titleId="latest-releases-title"
          subtitle="Current cinema programming and regional theatrical debuts."
          viewAllLabel={`View All (${allItems.length})`}
          isExpanded={isExpanded}
          onToggleExpand={
            allItems.length > 0 ? () => setIsExpanded((prev) => !prev) : undefined
          }
        />

        {isError ? (
          <ErrorCard
            title="Failed to Load Latest Releases"
            message={
              error instanceof Error
                ? error.message
                : 'Unable to query now playing feed.'
            }
            onRetry={() => refetch()}
          />
        ) : (
          <SkeletonHandoff
            isLoading={isLoading}
            contentKey="latest-releases-content"
            skeleton={
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <MediaSkeleton key={i} aspectRatio="2/3" />
                ))}
              </div>
            }
          >
            <PosterCarousel
              items={visibleItems}
              badgeLabel="In Theatres"
              showReleaseDate={true}
              ariaLabel="Latest Releases"
              isExpanded={isExpanded}
            />
          </SkeletonHandoff>
        )}
      </div>
    </section>
  );
}
