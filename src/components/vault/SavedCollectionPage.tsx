import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Film,
  Heart,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
  Tv,
  User as UserIcon,
} from 'lucide-react';
import {
  useFavoriteMutations,
  useFavorites,
  useSavedMediaDetails,
  useWatchlist,
  useWatchlistMutations,
} from '@/hooks/useVault';
import { MediaType } from '@/types/media';
import { VaultCollectionType } from '@/types/vault';
import { getPlaceholderImageUri } from '@/services/tmdb/images';

const FALLBACK_POSTER = getPlaceholderImageUri('CineVault', 'poster');

type FilterTab = 'all' | MediaType;

interface SavedCollectionPageProps {
  collectionType: VaultCollectionType;
  secondaryLink?: {
    to: string;
    label: string;
  };
}

const COLLECTION_COPY: Record<
  VaultCollectionType,
  {
    kicker: string;
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    removeAriaPrefix: string;
    removedToast: string;
  }
> = {
  watchlist: {
    kicker: 'PERSONAL CINEMA VAULT',
    title: 'My Watchlist',
    subtitle:
      'Movies and series queued for your next screening. Persisted to your Supabase account with strict Row Level Security.',
    emptyTitle: 'Your Watchlist Is Empty',
    emptyBody:
      'Save any movie or TV series from Discovery or a title detail page to build your personal queue.',
    removeAriaPrefix: 'Remove from Watchlist',
    removedToast: 'Removed from your Watchlist.',
  },
  favorites: {
    kicker: 'CURATED FILM ARCHIVE',
    title: 'My Favorites',
    subtitle:
      'Standout films and series you marked as favorites across Discovery and Detail views, synced to your Supabase account.',
    emptyTitle: 'No Favorites Yet',
    emptyBody:
      'Mark movies or TV series with the favorite heart control to curate your all-time standouts.',
    removeAriaPrefix: 'Remove from Favorites',
    removedToast: 'Removed from your Favorites.',
  },
};

export default function SavedCollectionPage({
  collectionType,
  secondaryLink,
}: SavedCollectionPageProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [crossPendingKey, setCrossPendingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [brokenPosters, setBrokenPosters] = useState<Record<string, boolean>>({});
  const timerRef = useRef<number | null>(null);

  const watchlistQuery = useWatchlist();
  const favoritesQuery = useFavorites();
  const watchlistMut = useWatchlistMutations();
  const favoritesMut = useFavoriteMutations();

  const activeQuery =
    collectionType === 'watchlist' ? watchlistQuery : favoritesQuery;
  const activeMutations =
    collectionType === 'watchlist' ? watchlistMut : favoritesMut;
  const secondaryQuery =
    collectionType === 'watchlist' ? favoritesQuery : watchlistQuery;
  const secondaryMutations =
    collectionType === 'watchlist' ? favoritesMut : watchlistMut;
  const SecondaryIcon = collectionType === 'watchlist' ? Heart : Bookmark;

  const copy = COLLECTION_COPY[collectionType];
  const HeaderIcon = collectionType === 'watchlist' ? Bookmark : Heart;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 4000);
  };

  const counts = useMemo(() => {
    let movies = 0;
    let tv = 0;
    for (const item of activeQuery.items) {
      if (item.media_type === 'movie') movies += 1;
      else tv += 1;
    }
    return {
      all: activeQuery.items.length,
      movie: movies,
      tv,
    };
  }, [activeQuery.items]);

  const filteredRecords = useMemo(() => {
    if (filter === 'all') return activeQuery.items;
    return activeQuery.items.filter((entry) => entry.media_type === filter);
  }, [activeQuery.items, filter]);

  const hydratedItems = useSavedMediaDetails(filteredRecords);

  const handleRemove = async (
    tmdbId: number,
    mediaType: MediaType,
    title: string
  ) => {
    const key = `${mediaType}:${tmdbId}`;
    setPendingKey(key);
    try {
      await activeMutations.removeItem({ tmdbId, mediaType });
      showFeedback('success', `${copy.removedToast} (${title})`);
    } catch (err) {
      showFeedback(
        'error',
        err instanceof Error ? err.message : `Unable to remove "${title}".`
      );
    } finally {
      setPendingKey(null);
    }
  };

  const handleCrossToggle = async (
    tmdbId: number,
    mediaType: MediaType,
    title: string
  ) => {
    const key = `${mediaType}:${tmdbId}`;
    setCrossPendingKey(key);
    try {
      const res = await secondaryMutations.toggleItem({ tmdbId, mediaType });
      const targetName =
        collectionType === 'watchlist' ? 'Favorites' : 'Watchlist';
      showFeedback(
        'success',
        res.action === 'removed'
          ? `Removed "${title}" from ${targetName}.`
          : `Added "${title}" to ${targetName}.`
      );
    } catch (err) {
      showFeedback(
        'error',
        err instanceof Error ? err.message : `Unable to update "${title}".`
      );
    } finally {
      setCrossPendingKey(null);
    }
  };

  return (
    <section
      className="min-h-[calc(100vh-14rem)] py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-cv-canvas text-cv-text transition-colors duration-300"
      aria-labelledby="vault-collection-heading"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Utility Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-xs font-mono font-bold text-cv-text-secondary hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring rounded px-1 py-0.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>BACK TO DISCOVERY</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {secondaryLink && (
              <Link
                to={secondaryLink.to}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border-strong text-xs font-mono font-bold text-cv-text transition-colors"
              >
                <span>{secondaryLink.label}</span>
              </Link>
            )}
            <Link
              to="/profile"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border-strong text-xs font-mono font-bold text-cv-text-secondary hover:text-cv-text transition-colors"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span>MEMBER PROFILE</span>
            </Link>
          </div>
        </div>

        {/* Editorial Header Surface */}
        <div className="bg-cv-card border border-cv-border rounded-2xl shadow-cv-card p-6 sm:p-8 text-cv-text space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center space-x-2 text-[11px] font-mono font-bold uppercase tracking-wider text-cv-cobalt">
                <HeaderIcon className="h-3.5 w-3.5" />
                <span>{copy.kicker}</span>
              </div>
              <h1
                id="vault-collection-heading"
                className="font-sans text-2xl sm:text-4xl font-bold text-cv-text tracking-tight"
              >
                {copy.title}
              </h1>
              <p className="font-sans text-xs sm:text-sm text-cv-text-secondary leading-relaxed">
                {copy.subtitle}
              </p>
            </div>

            {/* Type Filter Tabs */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-cv-surface border border-cv-border self-start md:self-auto"
              role="group"
              aria-label="Filter saved titles by media type"
            >
              <button
                type="button"
                onClick={() => setFilter('all')}
                aria-pressed={filter === 'all'}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-cv-btn-primary text-cv-btn-primary-text shadow-sm'
                    : 'text-cv-text-secondary hover:text-cv-text'
                }`}
              >
                ALL ({counts.all})
              </button>
              <button
                type="button"
                onClick={() => setFilter('movie')}
                aria-pressed={filter === 'movie'}
                className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                  filter === 'movie'
                    ? 'bg-cv-btn-primary text-cv-btn-primary-text shadow-sm'
                    : 'text-cv-text-secondary hover:text-cv-text'
                }`}
              >
                <Film className="h-3 w-3" />
                <span>MOVIES ({counts.movie})</span>
              </button>
              <button
                type="button"
                onClick={() => setFilter('tv')}
                aria-pressed={filter === 'tv'}
                className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                  filter === 'tv'
                    ? 'bg-cv-btn-primary text-cv-btn-primary-text shadow-sm'
                    : 'text-cv-text-secondary hover:text-cv-text'
                }`}
              >
                <Tv className="h-3 w-3" />
                <span>SERIES ({counts.tv})</span>
              </button>
            </div>
          </div>

          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              aria-live="polite"
              className={`rounded-xl px-4 py-3 text-xs font-mono border ${
                feedback.type === 'error'
                  ? 'bg-cv-danger/12 border-cv-danger/35 text-cv-danger-text'
                  : 'bg-cv-cobalt/15 border-cv-cobalt/35 text-blue-300'
              }`}
            >
              {feedback.message}
            </div>
          )}
        </div>

        {/* Collection Body States */}
        {activeQuery.isLoading ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5"
            role="status"
            aria-label={`Loading ${copy.title}`}
          >
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="bg-cv-card rounded-xl border border-cv-border overflow-hidden shadow-cv-subtle animate-pulse"
              >
                <div className="aspect-[2/3] bg-cv-surface" />
                <div className="p-3.5 space-y-2">
                  <div className="h-4 bg-cv-surface rounded w-3/4" />
                  <div className="h-3 bg-cv-surface/70 rounded w-1/2" />
                  <div className="h-8 bg-cv-surface rounded w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : activeQuery.isError ? (
          <div
            className="bg-cv-card border border-cv-border rounded-2xl shadow-cv-card p-8 text-center max-w-lg mx-auto space-y-4 text-cv-text"
            role="alert"
          >
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cv-danger/12 text-cv-danger-text border border-cv-danger/35">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-editorial text-lg font-medium text-cv-text">
                Unable to Load {copy.title}
              </h2>
              <p className="font-sans text-xs sm:text-sm text-cv-text-secondary">
                {activeQuery.error?.message ||
                  'A Supabase network or policy error prevented loading your saved collection.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void activeQuery.refetch()}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Loading</span>
            </button>
          </div>
        ) : activeQuery.items.length === 0 ? (
          <div className="bg-cv-card border border-cv-border rounded-2xl shadow-cv-card p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4 text-cv-text">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cv-cobalt/15 border border-cv-cobalt/30 text-cv-cobalt">
              <HeaderIcon className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-sans text-xl font-bold tracking-tight text-cv-text">
                {copy.emptyTitle}
              </h2>
              <p className="font-sans text-sm text-cv-text-secondary leading-relaxed">
                {copy.emptyBody}
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-bold tracking-wider uppercase transition-colors shadow-cv-subtle"
              >
                <span>Explore Discovery</span>
              </Link>
            </div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="bg-cv-card border border-cv-border rounded-2xl shadow-cv-card p-8 text-center max-w-lg mx-auto space-y-3 text-cv-text">
            <p className="font-editorial text-base font-medium text-cv-text">
              No {filter === 'movie' ? 'movies' : 'TV series'} saved in {copy.title} yet.
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-mono text-xs font-bold uppercase cursor-pointer"
            >
              <span>Show All ({counts.all})</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {hydratedItems.map(({ record, details, isLoading, isError, refetch }) => {
              const key = `${record.media_type}:${record.tmdb_id}`;
              const detailRoute = `/${record.media_type}/${record.tmdb_id}`;
              const resolvedTitle =
                details?.title ||
                `${record.media_type === 'movie' ? 'Movie' : 'Series'} #${record.tmdb_id}`;
              const isBusy = pendingKey === key;
              const posterUrl =
                !brokenPosters[key] && details?.posterUrl
                  ? details.posterUrl
                  : FALLBACK_POSTER;

              return (
                <article
                  key={key}
                  className="group relative bg-cv-card rounded-xl overflow-hidden border border-cv-border hover:border-cv-border-strong shadow-cv-subtle transition-all duration-300 flex flex-col"
                >
                  {/* Poster Link (No nested buttons inside <a>) */}
                  <div className="relative aspect-[2/3] w-full overflow-hidden bg-cv-surface">
                    <Link
                      to={detailRoute}
                      aria-label={`View details for ${resolvedTitle}`}
                      className="block w-full h-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-cv-ring"
                    >
                      <img
                        src={posterUrl}
                        alt={`${resolvedTitle} poster`}
                        loading="lazy"
                        onError={() =>
                          setBrokenPosters((prev) => ({ ...prev, [key]: true }))
                        }
                        className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />
                    </Link>

                    {/* Top Metadata Pills */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-10 pointer-events-none">
                      <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold uppercase tracking-wider bg-black/65 backdrop-blur-md text-white">
                        {record.media_type === 'movie' ? 'MOVIE' : 'TV'}
                      </span>

                      {details && details.tmdbRating > 0 && (
                        <div className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-md text-[11px] font-sans font-semibold text-white tabular-nums">
                          <Star className="h-3 w-3 text-cv-amber fill-cv-amber" />
                          <span>{details.tmdbRating}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="p-3.5 flex flex-col justify-between flex-1 space-y-3 bg-cv-card">
                    <div className="space-y-1">
                      {isLoading && !details ? (
                        <div className="space-y-1.5 animate-pulse">
                          <div className="h-4 bg-cv-surface rounded w-4/5" />
                          <div className="h-3 bg-cv-surface/70 rounded w-1/2" />
                        </div>
                      ) : (
                        <>
                          <Link
                            to={detailRoute}
                            className="block focus:outline-none focus:underline"
                          >
                            <h2 className="font-display text-sm font-semibold text-cv-text line-clamp-1 group-hover:text-white transition-colors">
                              {resolvedTitle}
                            </h2>
                          </Link>
                          <p className="text-xs font-sans font-medium text-zinc-400 flex items-center space-x-1.5 tabular-nums">
                            <span>{details?.year || '—'}</span>
                            <span aria-hidden="true">·</span>
                            <span className="uppercase">{record.media_type}</span>
                            {details && details.genres.length > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="line-clamp-1">
                                  {details.genres[0].name}
                                </span>
                              </>
                            )}
                          </p>
                        </>
                      )}

                      {isError && !details && (
                        <button
                          type="button"
                          onClick={refetch}
                          className="inline-flex items-center space-x-1 text-[11px] font-mono text-cv-cobalt hover:text-blue-400 underline cursor-pointer pt-0.5"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Retry TMDB details</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={crossPendingKey === key}
                        onClick={() =>
                          void handleCrossToggle(
                            record.tmdb_id,
                            record.media_type,
                            resolvedTitle
                          )
                        }
                        aria-pressed={secondaryQuery.hasItem(
                          record.tmdb_id,
                          record.media_type
                        )}
                        aria-label={
                          collectionType === 'watchlist'
                            ? secondaryQuery.hasItem(record.tmdb_id, record.media_type)
                              ? `Remove ${resolvedTitle} from Favorites`
                              : `Add ${resolvedTitle} to Favorites`
                            : secondaryQuery.hasItem(record.tmdb_id, record.media_type)
                              ? `Remove ${resolvedTitle} from Watchlist`
                              : `Add ${resolvedTitle} to Watchlist`
                        }
                        title={
                          collectionType === 'watchlist'
                            ? secondaryQuery.hasItem(record.tmdb_id, record.media_type)
                              ? 'In Favorites'
                              : 'Add to Favorites'
                            : secondaryQuery.hasItem(record.tmdb_id, record.media_type)
                              ? 'In Watchlist'
                              : 'Add to Watchlist'
                        }
                        className={`p-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 shrink-0 ${
                          secondaryQuery.hasItem(record.tmdb_id, record.media_type)
                            ? 'bg-cv-heart border-cv-heart text-white'
                            : 'border-cv-border hover:border-cv-heart/60 text-cv-text-muted hover:text-cv-heart'
                        }`}
                      >
                        {crossPendingKey === key ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <SecondaryIcon
                            className={`h-3.5 w-3.5 ${
                              secondaryQuery.hasItem(record.tmdb_id, record.media_type)
                                ? 'fill-white text-white'
                                : ''
                            }`}
                          />
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void handleRemove(
                            record.tmdb_id,
                            record.media_type,
                            resolvedTitle
                          )
                        }
                        aria-label={`${copy.removeAriaPrefix}: ${resolvedTitle}`}
                        className="flex-1 inline-flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg border border-cv-border hover:border-cv-danger/50 hover:bg-cv-danger/12 text-cv-text-muted hover:text-cv-danger-text text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>{isBusy ? 'Removing...' : 'Remove'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
