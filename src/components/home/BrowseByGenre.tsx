import { useMemo, useState } from 'react';
import { Film, Tv } from 'lucide-react';
import {
  useDiscoveryFeed,
  useGenres,
  usePopularSeries,
  useTrendingMovies,
} from '@/hooks/useTMDB';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import SectionHeader from './SectionHeader';
import PosterCarousel from './PosterCarousel';

const CURATED_MOVIE_GENRE_IDS = [
  18, // Drama
  878, // Science Fiction
  53, // Thriller
  80, // Crime
  28, // Action
  35, // Comedy
  10749, // Romance
  9648, // Mystery
  36, // History
  14, // Fantasy
  16, // Animation
  27, // Horror
  99, // Documentary
];

const CURATED_TV_GENRE_IDS = [
  18, // Drama
  10765, // Sci-Fi & Fantasy
  80, // Crime
  35, // Comedy
  10759, // Action & Adventure
  9648, // Mystery
  99, // Documentary
  16, // Animation
];

const FALLBACK_GENRE_NAMES: Record<number, string> = {
  18: 'Drama',
  878: 'Sci-Fi',
  53: 'Thriller',
  80: 'Crime',
  28: 'Action',
  35: 'Comedy',
  10749: 'Romance',
  9648: 'Mystery',
  36: 'History',
  14: 'Fantasy',
  16: 'Animation',
  27: 'Horror',
  99: 'Documentary',
  10765: 'Sci-Fi & Fantasy',
  10759: 'Action & Adventure',
};

export default function BrowseByGenre() {
  const [mediaFilter, setMediaFilter] = useState<'movie' | 'tv'>('movie');
  const [selectedGenreId, setSelectedGenreId] = useState<number | undefined>(undefined);
  const [isExpanded, setIsExpanded] = useState(false);

  const { data: genreMap } = useGenres();
  // Reuse already-cached homepage queries when "All" is active to avoid duplicate requests
  const trendingMovies = useTrendingMovies('week');
  const popularSeries = usePopularSeries();

  const discoveryTab = mediaFilter === 'tv' ? 'popular_tv' : 'trending_movies';
  const filteredDiscovery = useDiscoveryFeed(discoveryTab, selectedGenreId, {
    enabled: selectedGenreId !== undefined,
  });

  const genreOptions = useMemo(() => {
    const ids =
      mediaFilter === 'tv' ? CURATED_TV_GENRE_IDS : CURATED_MOVIE_GENRE_IDS;
    return ids.map((id) => ({
      id,
      label: genreMap?.get(id) ?? FALLBACK_GENRE_NAMES[id] ?? `Genre ${id}`,
    }));
  }, [genreMap, mediaFilter]);

  const activeFeed =
    selectedGenreId !== undefined
      ? filteredDiscovery
      : mediaFilter === 'tv'
      ? popularSeries
      : trendingMovies;

  const allItems = activeFeed.data?.items || [];
  const visibleItems = isExpanded ? allItems : allItems.slice(0, 12);

  const activeGenreLabel =
    selectedGenreId !== undefined
      ? genreOptions.find((g) => g.id === selectedGenreId)?.label
      : 'All Genres';

  const handleMediaSwitch = (nextType: 'movie' | 'tv') => {
    setMediaFilter(nextType);
    setSelectedGenreId(undefined);
    setIsExpanded(false);
  };

  return (
    <section
      id="genres"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-[#E3E1D7] bg-[#FAF9F5]"
      aria-labelledby="browse-by-genre-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeader
          kicker="Curated Index · Filter by Mood & Form"
          title="Browse by Genre"
          titleId="browse-by-genre-title"
          subtitle={`Exploring ${activeGenreLabel ?? 'All Genres'} across ${
            mediaFilter === 'tv' ? 'television series' : 'feature films'
          }.`}
          surface="light"
          viewAllLabel={allItems.length > 6 ? `View All (${allItems.length})` : undefined}
          isExpanded={isExpanded}
          onToggleExpand={
            allItems.length > 6 ? () => setIsExpanded((prev) => !prev) : undefined
          }
          action={
            <div
              className="inline-flex items-center rounded border border-[#E3E1D7] bg-[#F3F1E9] p-0.5 text-xs font-sans"
              role="group"
              aria-label="Filter genre catalog by format"
            >
              <button
                type="button"
                onClick={() => handleMediaSwitch('movie')}
                aria-pressed={mediaFilter === 'movie'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-medium transition-colors cursor-pointer ${
                  mediaFilter === 'movie'
                    ? 'bg-[#171B18] text-[#FAF9F5]'
                    : 'text-[#333B32] hover:text-[#171B18]'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                <span>Films</span>
              </button>
              <button
                type="button"
                onClick={() => handleMediaSwitch('tv')}
                aria-pressed={mediaFilter === 'tv'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-medium transition-colors cursor-pointer ${
                  mediaFilter === 'tv'
                    ? 'bg-[#171B18] text-[#FAF9F5]'
                    : 'text-[#333B32] hover:text-[#171B18]'
                }`}
              >
                <Tv className="h-3.5 w-3.5" />
                <span>Series</span>
              </button>
            </div>
          }
        />

        {/* Clean Genre Navigation Strip */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:flex-wrap"
          role="navigation"
          aria-label="Genre categories"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedGenreId(undefined);
              setIsExpanded(false);
            }}
            aria-pressed={selectedGenreId === undefined}
            className={`px-3.5 py-1.5 rounded-sm border text-xs font-sans font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              selectedGenreId === undefined
                ? 'bg-[#555F43] border-[#555F43] text-[#FAF9F5]'
                : 'bg-[#F3F1E9] border-[#E3E1D7] text-[#333B32] hover:border-[#78835C] hover:text-[#171B18]'
            }`}
          >
            All Genres
          </button>

          {genreOptions.map((genre) => {
            const isActive = selectedGenreId === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => {
                  setSelectedGenreId(genre.id);
                  setIsExpanded(false);
                }}
                aria-pressed={isActive}
                className={`px-3.5 py-1.5 rounded-sm border text-xs font-sans font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#555F43] border-[#555F43] text-[#FAF9F5]'
                    : 'bg-[#F3F1E9] border-[#E3E1D7] text-[#333B32] hover:border-[#78835C] hover:text-[#171B18]'
                }`}
              >
                {genre.label}
              </button>
            );
          })}
        </div>

        {/* Genre Results */}
        {activeFeed.isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <MediaSkeleton key={i} aspectRatio="2/3" surface="light" />
            ))}
          </div>
        ) : activeFeed.isError ? (
          <ErrorCard
            surface="light"
            title="Genre Discovery Unavailable"
            message={
              activeFeed.error instanceof Error
                ? activeFeed.error.message
                : 'Unable to retrieve titles for this genre.'
            }
            onRetry={() => activeFeed.refetch()}
          />
        ) : visibleItems.length === 0 ? (
          <div className="p-8 text-center rounded-md bg-[#F3F1E9] border border-[#E3E1D7] space-y-2">
            <h3 className="font-editorial text-lg font-medium text-[#171B18]">
              No Titles Found in {activeGenreLabel}
            </h3>
            <p className="font-sans text-xs text-[#333B32]/85">
              Try another genre or switch between Films and Series above.
            </p>
          </div>
        ) : (
          <PosterCarousel
            items={visibleItems}
            surface="light"
            ariaLabel={`${activeGenreLabel ?? 'All'} ${mediaFilter} selection`}
            isExpanded={isExpanded}
          />
        )}
      </div>
    </section>
  );
}
