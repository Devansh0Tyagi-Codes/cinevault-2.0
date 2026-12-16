import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Film, Info, Sparkles, Star } from 'lucide-react';
import { useNowPlayingMovies, useUpcomingMovies } from '@/hooks/useTMDB';
import { useUIStore } from '@/stores/ui-store';
import { NormalizedMediaItem } from '@/types/media';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import SectionHeader from './SectionHeader';

type CalendarFilter = 'all' | 'in_theatres' | 'upcoming';

interface CalendarEntry {
  item: NormalizedMediaItem;
  status: 'In Theatres' | 'Upcoming';
}

function formatCalendarDate(dateStr: string): {
  monthDay: string;
  year: string;
  sortKey: number;
} {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { monthDay: 'TBA', year: '', sortKey: Number.MAX_SAFE_INTEGER };
  }
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { monthDay: dateStr, year: '', sortKey: Number.MAX_SAFE_INTEGER };
  }
  return {
    monthDay: parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    year: String(parsed.getFullYear()),
    sortKey: parsed.getTime(),
  };
}

export default function ReleaseCalendar() {
  const preferredRegion = useUIStore((state) => state.preferredRegion);
  const [filter, setFilter] = useState<CalendarFilter>('all');
  const [brokenPosters, setBrokenPosters] = useState<Record<string, boolean>>({});

  // Reuses the exact React Query caches populated by LatestReleases & ComingSoon
  const nowPlaying = useNowPlayingMovies(preferredRegion);
  const upcoming = useUpcomingMovies(preferredRegion);

  const entries = useMemo<CalendarEntry[]>(() => {
    const map = new Map<number, CalendarEntry>();

    for (const item of upcoming.data?.items || []) {
      map.set(item.rawId, { item, status: 'Upcoming' });
    }
    for (const item of nowPlaying.data?.items || []) {
      if (!map.has(item.rawId)) {
        map.set(item.rawId, { item, status: 'In Theatres' });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (filter === 'all' && a.status !== b.status) {
        return a.status === 'Upcoming' ? -1 : 1;
      }
      const dateA = formatCalendarDate(a.item.releaseDate).sortKey;
      const dateB = formatCalendarDate(b.item.releaseDate).sortKey;
      return b.status === 'Upcoming' ? dateA - dateB : dateB - dateA;
    });
  }, [filter, nowPlaying.data?.items, upcoming.data?.items]);

  const filteredEntries = useMemo(() => {
    if (filter === 'in_theatres') {
      return entries.filter((e) => e.status === 'In Theatres');
    }
    if (filter === 'upcoming') {
      return entries.filter((e) => e.status === 'Upcoming');
    }
    return entries;
  }, [entries, filter]);

  const visibleEntries = filteredEntries.slice(0, 9);
  const isLoading = nowPlaying.isLoading || upcoming.isLoading;
  const isError = nowPlaying.isError && upcoming.isError;

  return (
    <section
      id="calendar"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-[#333B32] bg-[#242C25]"
      aria-labelledby="release-calendar-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeader
          kicker={`Release Ledger · ${preferredRegion} Schedule`}
          title="Release Calendar"
          titleId="release-calendar-title"
          subtitle="Chronological schedule of regional theatrical runs and upcoming premieres."
          surface="dark"
          action={
            <div
              className="inline-flex items-center rounded bg-[#171B18] border border-[#333B32] p-0.5 text-xs font-sans"
              role="group"
              aria-label="Filter release calendar"
            >
              <button
                type="button"
                onClick={() => setFilter('all')}
                aria-pressed={filter === 'all'}
                className={`px-3 py-1.5 rounded-sm font-medium transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-[#555F43] text-[#FAF9F5]'
                    : 'text-[#E3E1D7] hover:text-[#FAF9F5]'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilter('upcoming')}
                aria-pressed={filter === 'upcoming'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-medium transition-colors cursor-pointer ${
                  filter === 'upcoming'
                    ? 'bg-[#555F43] text-[#FAF9F5]'
                    : 'text-[#E3E1D7] hover:text-[#FAF9F5]'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>Upcoming</span>
              </button>
              <button
                type="button"
                onClick={() => setFilter('in_theatres')}
                aria-pressed={filter === 'in_theatres'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-medium transition-colors cursor-pointer ${
                  filter === 'in_theatres'
                    ? 'bg-[#555F43] text-[#FAF9F5]'
                    : 'text-[#E3E1D7] hover:text-[#FAF9F5]'
                }`}
              >
                <Film className="h-3 w-3" />
                <span>In Theatres</span>
              </button>
            </div>
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <MediaSkeleton key={i} aspectRatio="16/10" surface="dark" className="h-28" />
            ))}
          </div>
        ) : isError ? (
          <ErrorCard
            surface="dark"
            title="Release Calendar Unavailable"
            message="Failed to retrieve scheduled release dates from TMDB."
            onRetry={() => {
              void nowPlaying.refetch();
              void upcoming.refetch();
            }}
          />
        ) : visibleEntries.length === 0 ? (
          <div className="p-8 text-center rounded-md bg-[#171B18] border border-[#333B32] text-sm font-sans text-[#E3E1D7]">
            No scheduled titles available in this filter right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleEntries.map(({ item, status }) => {
              const formatted = formatCalendarDate(item.releaseDate);
              const posterSrc =
                brokenPosters[item.id] || !item.posterUrl
                  ? getPlaceholderImageUri(item.title, 'poster')
                  : item.posterUrl;
              const isUpcoming = status === 'Upcoming';

              return (
                <Link
                  key={`${status}-${item.id}`}
                  to={`/${item.mediaType}/${item.rawId}`}
                  className="group p-3.5 rounded-md bg-[#171B18] border border-[#333B32] hover:border-[#78835C] flex items-center gap-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83]"
                >
                  {/* Poster Thumbnail */}
                  <div className="w-14 aspect-[2/3] rounded-sm overflow-hidden bg-[#242C25] border border-[#333B32] shrink-0">
                    <img
                      src={posterSrc}
                      alt={`${item.title} poster`}
                      loading="lazy"
                      onError={() =>
                        setBrokenPosters((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>

                  {/* Schedule & Title Metadata */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-sans font-medium uppercase tracking-[0.1em] border ${
                          isUpcoming
                            ? 'bg-[#242C25] border-[#78835C] text-[#A5AE83]'
                            : 'bg-[#242C25] border-[#333B32] text-[#E3E1D7]'
                        }`}
                      >
                        <Calendar className="h-2.5 w-2.5" />
                        <span>{status}</span>
                      </span>

                      {item.tmdbRating > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-sans font-medium text-[#E3E1D7] tabular-nums">
                          <Star className="h-3 w-3 text-[#A5AE83] fill-[#A5AE83]" />
                          <span>{item.tmdbRating}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-editorial text-base font-medium text-[#FAF9F5] group-hover:text-[#A5AE83] transition-colors truncate">
                      {item.title}
                    </h3>

                    <div className="flex items-center justify-between gap-2 text-xs font-sans text-[#E3E1D7]/75 tabular-nums">
                      <span className="text-[#FAF9F5]/90 font-medium">
                        {formatted.monthDay}
                        {formatted.year ? `, ${formatted.year}` : ''}
                      </span>
                      <span className="truncate text-[11px] text-[#A5AE83]">
                        {item.genreNames[0] || preferredRegion}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Informational Schedule Notice */}
        <div className="px-4 py-3 rounded-md bg-[#171B18] border border-[#333B32] flex items-start sm:items-center gap-2.5 text-xs text-[#E3E1D7]/80 font-sans">
          <Info className="h-4 w-4 text-[#A5AE83] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Release dates reflect verified national theatrical schedules and regional debuts ({preferredRegion}). CineVault does not sell cinema tickets or display live seat availability.
          </span>
        </div>
      </div>
    </section>
  );
}
