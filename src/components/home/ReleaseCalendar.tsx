import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Film, Info, Sparkles, Star } from 'lucide-react';
import { useNowPlayingMovies, useUpcomingMovies } from '@/hooks/useTMDB';
import { useUIStore } from '@/stores/ui-store';
import { NormalizedMediaItem } from '@/types/media';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import { GlidingTabGroup, SkeletonHandoff } from '@/components/motion';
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
      className="scroll-mt-16 py-12 sm:py-16 border-b border-cv-border bg-cv-canvas-alt transition-colors duration-300"
      aria-labelledby="release-calendar-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeader
          kicker={`Release Ledger · ${preferredRegion} Schedule`}
          title="Release Calendar"
          titleId="release-calendar-title"
          subtitle="Chronological schedule of regional theatrical runs and upcoming premieres."
          action={
            <GlidingTabGroup<CalendarFilter>
              layoutId="release-calendar-filter"
              ariaLabel="Filter release calendar"
              size="sm"
              variant="card"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'All' },
                {
                  value: 'upcoming',
                  label: 'Upcoming',
                  icon: <Sparkles className="h-3 w-3" />,
                },
                {
                  value: 'in_theatres',
                  label: 'In Theatres',
                  icon: <Film className="h-3 w-3" />,
                },
              ]}
            />
          }
        />

        {isError ? (
          <ErrorCard
            title="Release Calendar Unavailable"
            message="Failed to retrieve scheduled release dates from TMDB."
            onRetry={() => {
              void nowPlaying.refetch();
              void upcoming.refetch();
            }}
          />
        ) : (
          <SkeletonHandoff
            isLoading={isLoading}
            contentKey="release-calendar-content"
            skeleton={
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <MediaSkeleton key={i} aspectRatio="16/10" className="h-28" />
                ))}
              </div>
            }
          >
            {visibleEntries.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-cv-card border border-cv-border text-sm font-sans text-cv-text-secondary">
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
                      className="group p-3.5 rounded-xl bg-cv-card border border-cv-border hover:border-cv-accent/70 flex items-center gap-4 transition-all hover:-translate-y-0.5 shadow-cv-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent"
                    >
                      {/* Poster Thumbnail */}
                      <div className="w-14 aspect-[2/3] rounded-md overflow-hidden bg-cv-surface border border-cv-border shrink-0">
                        <img
                          src={posterSrc}
                          alt={`${item.title} poster`}
                          loading="lazy"
                          onError={() =>
                            setBrokenPosters((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-300"
                        />
                      </div>

                      {/* Schedule & Title Metadata */}
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-sans font-medium uppercase tracking-[0.1em] border ${
                              isUpcoming
                                ? 'bg-cv-accent/15 border-cv-accent/40 text-cv-accent'
                                : 'bg-cv-surface border-cv-border text-cv-text-secondary'
                            }`}
                          >
                            <Calendar className="h-2.5 w-2.5" />
                            <span>{status}</span>
                          </span>

                          {item.tmdbRating > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-cv-text tabular-nums">
                              <Star className="h-3 w-3 text-cv-accent fill-cv-accent" />
                              <span>{item.tmdbRating}</span>
                            </span>
                          )}
                        </div>

                        <h3 className="font-editorial text-base font-medium text-cv-text group-hover:text-cv-accent transition-colors truncate">
                          {item.title}
                        </h3>

                        <div className="flex items-center justify-between gap-2 text-xs font-sans text-cv-text-muted tabular-nums">
                          <span className="text-cv-text-secondary font-medium">
                            {formatted.monthDay}
                            {formatted.year ? `, ${formatted.year}` : ''}
                          </span>
                          <span className="truncate text-[11px] text-cv-accent">
                            {item.genreNames[0] || preferredRegion}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </SkeletonHandoff>
        )}

        {/* Informational Schedule Notice */}
        <div className="px-4 py-3 rounded-xl bg-cv-card border border-cv-border flex items-start sm:items-center gap-2.5 text-xs text-cv-text-secondary font-sans">
          <Info className="h-4 w-4 text-cv-accent shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Release dates reflect verified national theatrical schedules and regional debuts ({preferredRegion}). CineVault does not sell cinema tickets or display live seat availability.
          </span>
        </div>
      </div>
    </section>
  );
}
