import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NormalizedMediaItem } from '@/types/media';
import MovieCard from './MovieCard';

interface PosterCarouselProps {
  items: NormalizedMediaItem[];
  surface?: 'light' | 'dark';
  showRank?: boolean;
  badgeLabel?: string;
  badgeType?: 'theatrical' | 'ott' | 'upcoming';
  showReleaseDate?: boolean;
  computeCountdownDays?: (item: NormalizedMediaItem) => number | undefined;
  ariaLabel: string;
  isExpanded?: boolean;
}

export default function PosterCarousel({
  items,
  surface = 'light',
  showRank = false,
  badgeLabel,
  badgeType = 'theatrical',
  showReleaseDate = false,
  computeCountdownDays,
  ariaLabel,
  isExpanded = false,
}: PosterCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const isDark = surface === 'dark';

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    if (isExpanded) return;
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [items.length, isExpanded, updateScrollState]);

  const scrollTrack = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.72, 260);
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  if (isExpanded) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
        {items.map((item, idx) => (
          <MovieCard
            key={item.id}
            item={item}
            surface={surface}
            rank={showRank ? idx + 1 : undefined}
            badgeLabel={badgeLabel}
            badgeType={badgeType}
            showReleaseDate={showReleaseDate}
            countdownDays={computeCountdownDays ? computeCountdownDays(item) : undefined}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="relative group/carousel min-w-0">
      {/* Desktop/Tablet Scroll Controls */}
      {items.length > 2 && (
        <div className="hidden sm:flex items-center justify-end gap-1.5 mb-3">
          <button
            type="button"
            onClick={() => scrollTrack('left')}
            disabled={!canScrollLeft}
            aria-label={`Scroll ${ariaLabel} left`}
            className={`p-1.5 rounded border transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default ${
              isDark
                ? 'bg-[#171B18] border-[#333B32] text-[#FAF9F5] hover:border-[#A5AE83] hover:text-[#A5AE83]'
                : 'bg-[#FAF9F5] border-[#E3E1D7] text-[#171B18] hover:border-[#78835C] hover:text-[#555F43]'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack('right')}
            disabled={!canScrollRight}
            aria-label={`Scroll ${ariaLabel} right`}
            className={`p-1.5 rounded border transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default ${
              isDark
                ? 'bg-[#171B18] border-[#333B32] text-[#FAF9F5] hover:border-[#A5AE83] hover:text-[#A5AE83]'
                : 'bg-[#FAF9F5] border-[#E3E1D7] text-[#171B18] hover:border-[#78835C] hover:text-[#555F43]'
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Horizontal Swipeable Poster Track:
          Mobile (390px): ~2 posters visible
          Tablet (900px): ~3.5 posters visible
          Desktop (1440px): ~5.5-6 posters visible */}
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        role="region"
        aria-label={ariaLabel}
        className="flex gap-3.5 sm:gap-4 lg:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth pb-1 touch-pan-x"
      >
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="snap-start shrink-0 w-[calc((100%-14px)/2.08)] sm:w-[calc((100%-48px)/3.5)] md:w-[calc((100%-48px)/4)] lg:w-[calc((100%-80px)/5)] xl:w-[calc((100%-100px)/5.75)]"
          >
            <MovieCard
              item={item}
              surface={surface}
              rank={showRank ? idx + 1 : undefined}
              badgeLabel={badgeLabel}
              badgeType={badgeType}
              showReleaseDate={showReleaseDate}
              countdownDays={computeCountdownDays ? computeCountdownDays(item) : undefined}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
