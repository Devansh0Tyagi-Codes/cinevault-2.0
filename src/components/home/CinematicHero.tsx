import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Heart,
  Star,
  Play,
  ArrowRight,
  Loader2,
  X,
  ExternalLink,
} from 'lucide-react';
import { useTrendingMovies } from '@/hooks/useTMDB';
import { useMediaVideos } from '@/hooks/useMediaDetails';
import { useMediaVaultStatus } from '@/hooks/useVault';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import MockModeBadge from '@/components/common/MockModeBadge';
import VerdictBadge from '@/components/verdicts/VerdictBadge';
import { NormalizedMediaItem } from '@/types/media';
import { getPlaceholderImageUri } from '@/services/tmdb/images';

function TrendingRailItem({ item }: { item: NormalizedMediaItem }) {
  const [hasError, setHasError] = useState(false);
  const src =
    hasError || !item.posterUrl
      ? getPlaceholderImageUri(item.title, 'poster')
      : item.posterUrl;

  return (
    <Link
      to={`/${item.mediaType}/${item.rawId}`}
      className="group snap-start shrink-0 w-[112px] sm:w-[120px] lg:w-[calc((100%-36px)/4)] flex flex-col gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83] rounded-sm"
      aria-label={`View details for ${item.title}`}
    >
      <div className="relative aspect-[2/3] w-full rounded-sm overflow-hidden border border-[#333B32] group-hover:border-[#A5AE83] bg-[#242C25] transition-colors">
        <img
          src={src}
          alt={`${item.title} poster`}
          loading="eager"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
        />
        {item.tmdbRating > 0 && (
          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-sm bg-[#171B18]/90 border border-[#333B32] text-[10px] font-sans font-semibold text-[#FAF9F5] tabular-nums flex items-center gap-0.5">
            <Star className="h-2.5 w-2.5 text-[#A5AE83] fill-[#A5AE83]" />
            <span>{item.tmdbRating}</span>
          </span>
        )}
      </div>
      <div className="space-y-0.5 min-w-0">
        <p className="font-sans text-xs font-medium text-[#FAF9F5] group-hover:text-[#A5AE83] transition-colors line-clamp-1">
          {item.title}
        </p>
        <p className="font-sans text-[11px] text-[#E3E1D7]/70 tabular-nums">
          {item.year}
        </p>
      </div>
    </Link>
  );
}

export default function CinematicHero() {
  const navigate = useNavigate();
  const location = useLocation();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [backdropError, setBackdropError] = useState(false);
  const timerRef = useRef<number | null>(null);

  const { data, isLoading, isError, error, refetch } = useTrendingMovies('week');
  const items = data?.items || [];
  // Keep featured selection deterministic & stable during a page visit
  const heroItem = items[0];
  const railItems = items.slice(1, 5);

  const { data: videoData } = useMediaVideos(
    heroItem?.rawId,
    heroItem?.mediaType ?? 'movie'
  );
  const primaryTrailer = videoData?.primaryTrailer ?? null;

  const {
    isAuthenticated,
    isInWatchlist,
    isFavorite,
    isUpdatingWatchlist,
    isUpdatingFavorite,
    toggleWatchlist,
    toggleFavorite,
  } = useMediaVaultStatus(heroItem?.rawId ?? 0, heroItem?.mediaType ?? 'movie');

  useEffect(() => {
    setBackdropError(false);
  }, [heroItem?.id]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isTrailerOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsTrailerOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isTrailerOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveToggle = async () => {
    if (!heroItem) return;
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          notice: `Sign in to save "${heroItem.title}" to your personal Watchlist.`,
        },
      });
      return;
    }

    try {
      const result = await toggleWatchlist();
      showToast(
        result.action === 'removed'
          ? 'Removed from your Watchlist'
          : 'Saved to your Watchlist'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to update your Watchlist.'
      );
    }
  };

  const handleFavoriteToggle = async () => {
    if (!heroItem) return;
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          notice: `Sign in to mark "${heroItem.title}" as a Favorite.`,
        },
      });
      return;
    }

    try {
      const result = await toggleFavorite();
      showToast(
        result.action === 'removed'
          ? 'Removed from your Favorites'
          : 'Added to your Favorites'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to update your Favorites.'
      );
    }
  };

  if (isLoading) {
    return (
      <section
        id="featured"
        className="relative py-8 bg-[#171B18] border-b border-[#333B32]"
        aria-label="Loading featured spotlight"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MediaSkeleton
            aspectRatio="2.39/1"
            surface="dark"
            className="w-full h-80 sm:h-[460px]"
          />
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section
        id="featured"
        className="py-10 bg-[#171B18] border-b border-[#333B32]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorCard
            surface="dark"
            title="Featured Spotlight Unavailable"
            message={
              error instanceof Error
                ? error.message
                : 'Failed to connect to TMDB services.'
            }
            onRetry={() => refetch()}
          />
        </div>
      </section>
    );
  }

  if (!heroItem) {
    return null;
  }

  const backdropSrc =
    backdropError || !heroItem.backdropUrl
      ? getPlaceholderImageUri(heroItem.title, 'backdrop')
      : heroItem.backdropUrl;

  return (
    <section
      id="featured"
      className="scroll-mt-16 relative bg-[#171B18] border-b border-[#333B32] overflow-hidden"
      aria-labelledby="hero-title"
    >
      {/* Full-Bleed Atmospheric Backdrop */}
      <div className="relative min-h-[430px] sm:min-h-[500px] lg:min-h-[580px] flex flex-col justify-end">
        <img
          src={backdropSrc}
          alt={`${heroItem.title} — Cinematic Backdrop`}
          onError={() => setBackdropError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
          loading="eager"
        />

        {/* Editorial Cinema Projection Vignettes (Strictly Night Ink, zero AI color gradients) */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#171B18] via-[#171B18]/75 to-[#171B18]/30 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#171B18] via-[#171B18]/70 via-45% to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Hero Foreground Container */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pb-10 lg:pb-12 space-y-6">
          {data?.isMockMode && <MockModeBadge />}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            {/* Left Column: Featured Movie Editorial Presentation */}
            <div className="lg:col-span-7 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-sans font-medium uppercase tracking-[0.16em] text-[#A5AE83]">
                <span className="inline-block w-4 h-px bg-[#A5AE83]" aria-hidden="true" />
                <span>Featured Selection</span>
                <span className="text-[#E3E1D7]/40" aria-hidden="true">·</span>
                <span className="text-[#E3E1D7]">Trending #1</span>
              </div>

              <h1
                id="hero-title"
                className="font-editorial text-3xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.02em] text-[#FAF9F5] leading-[1.05] text-balance"
              >
                {heroItem.title}
              </h1>

              {/* Metadata Line: Release Year, Genre, Rating & Community Verdict */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm font-sans text-[#E3E1D7]">
                <span className="font-medium text-[#FAF9F5] tabular-nums">
                  {heroItem.year}
                </span>

                {heroItem.genreNames.length > 0 && (
                  <>
                    <span className="text-[#78835C]" aria-hidden="true">·</span>
                    <span>{heroItem.genreNames.slice(0, 3).join(' · ')}</span>
                  </>
                )}

                {heroItem.tmdbRating > 0 && (
                  <>
                    <span className="text-[#78835C]" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#FAF9F5] tabular-nums">
                      <Star className="h-3.5 w-3.5 text-[#A5AE83] fill-[#A5AE83]" />
                      <span>{heroItem.tmdbRating}/10</span>
                    </span>
                  </>
                )}

                <span className="text-[#78835C]" aria-hidden="true">·</span>
                <VerdictBadge
                  tmdbId={heroItem.rawId}
                  mediaType={heroItem.mediaType}
                  mediaTitle={heroItem.title}
                  size="sm"
                  surface="dark"
                />
              </div>

              {/* Short Overview */}
              <p className="font-sans text-sm sm:text-[15px] text-[#E3E1D7]/90 leading-relaxed line-clamp-3 max-w-2xl">
                {heroItem.synopsis}
              </p>

              {/* Primary & Vault Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {primaryTrailer && (
                  <button
                    type="button"
                    onClick={() => setIsTrailerOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#555F43] hover:bg-[#78835C] text-[#FAF9F5] font-sans text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-[#FAF9F5]" />
                    <span>Watch Trailer</span>
                  </button>
                )}

                <Link
                  to={`/${heroItem.mediaType}/${heroItem.rawId}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#FAF9F5] hover:bg-[#E3E1D7] text-[#171B18] font-sans text-xs font-semibold tracking-wider uppercase transition-colors"
                >
                  <span>View Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => void handleSaveToggle()}
                  disabled={isUpdatingWatchlist}
                  aria-pressed={isInWatchlist}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded border text-xs font-sans font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                    isInWatchlist
                      ? 'bg-[#242C25] border-[#A5AE83] text-[#FAF9F5]'
                      : 'bg-[#171B18]/75 hover:bg-[#242C25] border-[#333B32] hover:border-[#78835C] text-[#E3E1D7] hover:text-[#FAF9F5]'
                  }`}
                >
                  {isUpdatingWatchlist ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bookmark
                      className={`h-3.5 w-3.5 ${
                        isInWatchlist ? 'fill-[#A5AE83] text-[#A5AE83]' : 'text-[#A5AE83]'
                      }`}
                    />
                  )}
                  <span>{isInWatchlist ? 'In Watchlist' : 'Watchlist'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleFavoriteToggle()}
                  disabled={isUpdatingFavorite}
                  aria-pressed={isFavorite}
                  aria-label={isFavorite ? 'Remove featured movie from Favorites' : 'Add featured movie to Favorites'}
                  className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded border text-xs font-sans font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                    isFavorite
                      ? 'bg-[#242C25] border-[#A5AE83] text-[#FAF9F5]'
                      : 'bg-[#171B18]/75 hover:bg-[#242C25] border-[#333B32] hover:border-[#78835C] text-[#E3E1D7] hover:text-[#FAF9F5]'
                  }`}
                >
                  {isUpdatingFavorite ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        isFavorite ? 'fill-[#A5AE83] text-[#A5AE83]' : 'text-[#A5AE83]'
                      }`}
                    />
                  )}
                  <span className="hidden sm:inline">{isFavorite ? 'Favorited' : 'Favorite'}</span>
                </button>
              </div>

              {toastMessage && (
                <div
                  role="status"
                  className="inline-block text-xs font-sans bg-[#242C25] border border-[#78835C] px-3 py-2 rounded text-[#FAF9F5]"
                >
                  {toastMessage}
                </div>
              )}
            </div>

            {/* Desktop Horizontal Trending Poster Rail Alongside Featured Movie */}
            {railItems.length > 0 && (
              <div className="hidden lg:block lg:col-span-5 min-w-0">
                <div className="p-4 rounded-md bg-[#171B18]/85 border border-[#333B32] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#333B32] pb-2">
                    <span className="text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-[#A5AE83]">
                      Trending This Week
                    </span>
                    <a
                      href="#trending"
                      className="text-[11px] font-sans text-[#E3E1D7]/80 hover:text-[#FAF9F5] transition-colors"
                    >
                      Explore all
                    </a>
                  </div>

                  <div
                    className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1"
                    aria-label="Trending poster rail"
                  >
                    {railItems.map((item) => (
                      <TrendingRailItem key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Swipeable Trending Rail Immediately Below Compact Hero */}
      {railItems.length > 0 && (
        <div className="lg:hidden bg-[#242C25] border-t border-[#333B32] px-4 sm:px-6 py-4">
          <div className="max-w-7xl mx-auto space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-[#A5AE83]">
                Also Trending This Week
              </span>
              <a
                href="#trending"
                className="text-[11px] font-sans text-[#E3E1D7]/85 hover:text-[#FAF9F5]"
              >
                See all
              </a>
            </div>
            <div
              className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory touch-pan-x pb-1"
              aria-label="Swipeable trending poster rail"
            >
              {railItems.map((item) => (
                <TrendingRailItem key={item.id} item={item} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Trailer Lightbox Modal */}
      {isTrailerOpen && primaryTrailer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hero-trailer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171B18]/85"
          onClick={() => setIsTrailerOpen(false)}
        >
          <div
            className="w-full max-w-4xl rounded-md bg-[#171B18] border border-[#333B32] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#333B32] bg-[#242C25]">
              <div className="min-w-0">
                <p className="text-[10px] font-sans uppercase tracking-[0.14em] text-[#A5AE83]">
                  Official Trailer
                </p>
                <h3
                  id="hero-trailer-modal-title"
                  className="font-editorial text-lg font-medium text-[#FAF9F5] truncate"
                >
                  {heroItem.title} — {primaryTrailer.name}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`https://www.youtube.com/watch?v=${primaryTrailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#171B18] border border-[#333B32] hover:border-[#78835C] text-xs font-sans text-[#E3E1D7] hover:text-[#FAF9F5] transition-colors"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsTrailerOpen(false)}
                  aria-label="Close trailer"
                  className="p-1.5 rounded bg-[#171B18] border border-[#333B32] hover:border-[#A5AE83] text-[#E3E1D7] hover:text-[#FAF9F5] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${primaryTrailer.key}?rel=0&modestbranding=1`}
                title={`${heroItem.title} — ${primaryTrailer.name}`}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
