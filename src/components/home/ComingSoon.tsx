import { useState } from 'react';
import { useUpcomingMovies } from '@/hooks/useTMDB';
import { useUIStore } from '@/stores/ui-store';
import { NormalizedMediaItem } from '@/types/media';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import { SkeletonHandoff } from '@/components/motion';
import SectionHeader from './SectionHeader';
import PosterCarousel from './PosterCarousel';

function getFutureCountdownDays(item: NormalizedMediaItem): number | undefined {
  if (!item.releaseDate || !/^\d{4}-\d{2}-\d{2}$/.test(item.releaseDate)) {
    return undefined;
  }
  const release = new Date(`${item.releaseDate}T00:00:00`);
  if (Number.isNaN(release.getTime())) return undefined;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.ceil((release.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays > 0 && diffDays <= 365 ? diffDays : undefined;
}

export default function ComingSoon() {
  const preferredRegion = useUIStore((state) => state.preferredRegion);
  const { data, isLoading, isError, error, refetch } = useUpcomingMovies(preferredRegion);
  const [isExpanded, setIsExpanded] = useState(false);

  const allItems = data?.items || [];
  const visibleItems = isExpanded ? allItems : allItems.slice(0, 12);

  return (
    <section
      id="coming-soon"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-cv-border bg-cv-canvas transition-colors duration-300"
      aria-labelledby="coming-soon-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeader
          kicker={
            data?.isMockMode
              ? 'Demonstration Timeline · Upcoming'
              : `Upcoming Premieres · ${preferredRegion}`
          }
          title="Coming Soon"
          titleId="coming-soon-title"
          subtitle="Confirmed upcoming theatrical and digital debuts with scheduled release dates."
          viewAllLabel={`View All (${allItems.length})`}
          isExpanded={isExpanded}
          onToggleExpand={
            allItems.length > 0 ? () => setIsExpanded((prev) => !prev) : undefined
          }
        />

        {isError ? (
          <ErrorCard
            title="Failed to Load Upcoming Releases"
            message={
              error instanceof Error
                ? error.message
                : 'Unable to query upcoming feed.'
            }
            onRetry={() => refetch()}
          />
        ) : (
          <SkeletonHandoff
            isLoading={isLoading}
            contentKey="coming-soon-content"
            skeleton={
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <MediaSkeleton key={i} aspectRatio="2/3" />
                ))}
              </div>
            }
          >
            <PosterCarousel
              items={visibleItems}
              badgeLabel="Upcoming"
              showReleaseDate={true}
              computeCountdownDays={getFutureCountdownDays}
              ariaLabel="Coming Soon Movies"
              isExpanded={isExpanded}
            />
          </SkeletonHandoff>
        )}
      </div>
    </section>
  );
}
