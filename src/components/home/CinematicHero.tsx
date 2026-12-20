import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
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
import { LiquidHeartButton, MagneticButton } from '@/components/motion';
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
      className="group snap-start shrink-0 w-[108px] sm:w-[116px] lg:w-[calc((100%-36px)/4)] flex flex-col gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring rounded-lg"
      aria-label={`View details for ${item.title}`}
    >
      <div className="relative aspect-[2/3] w-full rounded-lg overflow-hidden border border-cv-border group-hover:border-cv-border-strong bg-cv-surface transition-colors">
        <img
          src={src}
          alt={`${item.title} poster`}
          loading="eager"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
        />
        {item.tmdbRating > 0 && (
          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-md text-[10px] font-sans font-semibold text-white tabular-nums flex items-center gap-0.5">
            <Star className="h-2.5 w-2.5 text-cv-amber fill-cv-amber" />
            <span>{item.tmdbRating}</span>
          </span>
        )}
      </div>
      <div className="space-y-0.5 min-w-0">
        <p className="font-sans text-xs font-medium text-cv-text group-hover:text-white transition-colors line-clamp-1">
          {item.title}
        </p>
        <p className="font-sans text-[11px] text-zinc-400 tabular-nums">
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
        className="relative py-10 bg-cv-canvas border-b border-cv-border"
        aria-label="Loading featured spotlight"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MediaSkeleton
            aspectRatio="2.39/1"
            className="w-full h-72 sm:h-[420px]"
          />
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section
        id="featured"
        className="py-10 bg-cv-canvas border-b border-cv-border"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorCard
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
      className="scroll-mt-16 relative bg-cv-canvas border-b border-cv-border overflow-hidden"
      aria-labelledby="hero-title"
    >
      {/* Subtle Ambient Monochrome Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-20"
      >
        <div
          style={backdropSrc ? { backgroundImage: `url("${backdropSrc}")` } : undefined}
          className="w-full h-full bg-cover bg-center blur-3xl scale-110 saturate-50"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-cv-canvas/40 via-cv-canvas/85 to-cv-canvas" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-6">
        {data?.isMockMode && <MockModeBadge />}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Column (7 cols): High-Contrast Monochrome Studio Copy & Actions */}
          <div className="md:col-span-7 space-y-5 min-w-0 order-2 md:order-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-cv-cobalt" aria-hidden="true" />
              <span>Spotlight</span>
              <span className="text-zinc-600">·</span>
              <span className="text-zinc-200">Trending #1</span>
            </div>

            <h1
              id="hero-title"
              className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.025em] text-white leading-[1.06] text-balance"
            >
              {heroItem.title}
            </h1>

            {/* Crisp Borderless Metadata Line */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-sm font-sans font-medium text-zinc-300 tabular-nums">
              <span className="text-zinc-100">{heroItem.year}</span>

              {heroItem.genreNames.length > 0 && (
                <>
                  <span className="text-zinc-600" aria-hidden="true">·</span>
                  <span className="text-zinc-400">
                    {heroItem.genreNames.slice(0, 3).join(' · ')}
                  </span>
                </>
              )}

              {heroItem.tmdbRating > 0 && (
                <>
                  <span className="text-zinc-600" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    <Star className="h-3.5 w-3.5 text-cv-amber fill-cv-amber" />
                    <span>{heroItem.tmdbRating}/10</span>
                  </span>
                </>
              )}

              <VerdictBadge
                tmdbId={heroItem.rawId}
                mediaType={heroItem.mediaType}
                mediaTitle={heroItem.title}
                size="sm"
                surface="dark"
              />
            </div>

            <p className="font-sans text-sm sm:text-[15px] text-cv-text-secondary leading-relaxed line-clamp-3 max-w-2xl">
              {heroItem.synopsis}
            </p>

            {/* Clean Action Bar */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {primaryTrailer && (
                <MagneticButton strength={5}>
                  <button
                    type="button"
                    onClick={() => setIsTrailerOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-semibold tracking-wide transition-colors cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Watch Trailer</span>
                  </button>
                </MagneticButton>
              )}

              <MagneticButton strength={5}>
                <Link
                  to={`/${heroItem.mediaType}/${heroItem.rawId}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cv-surface hover:bg-cv-surface-hover border border-cv-border-strong text-cv-text font-sans text-xs font-semibold tracking-wide transition-colors"
                >
                  <span>View Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </MagneticButton>

              <button
                type="button"
                onClick={() => void handleSaveToggle()}
                disabled={isUpdatingWatchlist}
                aria-pressed={isInWatchlist}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-sans font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                  isInWatchlist
                    ? 'bg-cv-cobalt/15 border-cv-cobalt/50 text-cv-text'
                    : 'bg-cv-card hover:bg-cv-surface border-cv-border hover:border-cv-border-strong text-cv-text-secondary hover:text-cv-text'
                }`}
              >
                {isUpdatingWatchlist ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Bookmark
                    className={`h-3.5 w-3.5 ${
                      isInWatchlist ? 'text-cv-cobalt fill-current' : 'text-cv-text-secondary'
                    }`}
                  />
                )}
                <span>{isInWatchlist ? 'In Watchlist' : 'Watchlist'}</span>
              </button>

              <LiquidHeartButton
                active={isFavorite}
                disabled={isUpdatingFavorite}
                variant="pill"
                size="sm"
                showLabel={isFavorite ? 'Favorited' : 'Favorite'}
                onClick={() => void handleFavoriteToggle()}
                ariaLabel={
                  isFavorite
                    ? 'Remove featured movie from Favorites'
                    : 'Add featured movie to Favorites'
                }
              />
            </div>

            {toastMessage && (
              <div
                role="status"
                className="inline-block text-xs font-sans bg-cv-card-elevated border border-cv-border-strong px-3 py-2 rounded-lg text-cv-text shadow-cv-subtle"
              >
                {toastMessage}
              </div>
            )}
          </div>

          {/* Right Column (5 cols): 21st.dev Framed Cinema Canvas + Trending Queue Card */}
          <div className="md:col-span-5 min-w-0 order-1 md:order-2">
            <div className="rounded-2xl bg-cv-card border border-cv-border overflow-hidden shadow-cv-card">
              {/* Crisp Framed Backdrop Image */}
              <div className="relative aspect-[16/10] w-full bg-cv-hero-bg overflow-hidden border-b border-cv-border">
                <img
                  src={backdropSrc}
                  alt={`${heroItem.title} — Cinematic Backdrop`}
                  onError={() => setBackdropError(true)}
                  className="w-full h-full object-cover object-center"
                  loading="eager"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20"
                />

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-black/65 backdrop-blur-md font-sans font-medium text-[11px] text-zinc-200">
                    Featured Frame
                  </span>
                  {primaryTrailer && (
                    <button
                      type="button"
                      onClick={() => setIsTrailerOpen(true)}
                      aria-label={`Play ${heroItem.title} trailer preview`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 hover:bg-cv-btn-primary border border-white/20 text-[11px] font-sans font-medium text-white transition-colors cursor-pointer"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>Preview</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Integrated Trending Queue Inside Same Bento Card (Desktop) */}
              {railItems.length > 0 && (
                <div className="hidden lg:block p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-zinc-400">
                      Up Next This Week
                    </span>
                    <a
                      href="#trending"
                      className="text-xs font-sans text-cv-text-secondary hover:text-cv-text transition-colors"
                    >
                      View all →
                    </a>
                  </div>

                  <div
                    className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-0.5"
                    aria-label="Trending poster rail"
                  >
                    {railItems.map((item) => (
                      <TrendingRailItem key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Swipeable Trending Strip */}
        {railItems.length > 0 && (
          <div className="lg:hidden rounded-xl bg-cv-card border border-cv-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-zinc-400">
                Also Trending This Week
              </span>
              <a
                href="#trending"
                className="text-xs font-sans text-cv-text-secondary hover:text-cv-text"
              >
                See all →
              </a>
            </div>
            <div
              className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory touch-pan-x pb-0.5"
              aria-label="Swipeable trending poster rail"
            >
              {railItems.map((item) => (
                <TrendingRailItem key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Trailer Lightbox Modal */}
      {isTrailerOpen && primaryTrailer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hero-trailer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cv-overlay/90 backdrop-blur-md"
          onClick={() => setIsTrailerOpen(false)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl bg-cv-card-elevated border border-cv-border-strong overflow-hidden shadow-cv-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-cv-border bg-cv-card">
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-cv-text-muted">
                  Official Trailer
                </p>
                <h3
                  id="hero-trailer-modal-title"
                  className="font-sans text-base sm:text-lg font-semibold text-cv-text truncate"
                >
                  {heroItem.title} — {primaryTrailer.name}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`https://www.youtube.com/watch?v=${primaryTrailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cv-surface border border-cv-border hover:border-cv-border-strong text-xs font-sans text-cv-text-secondary hover:text-cv-text transition-colors"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsTrailerOpen(false)}
                  aria-label="Close trailer"
                  className="p-1.5 rounded-lg bg-cv-surface border border-cv-border hover:border-cv-border-strong text-cv-text-secondary hover:text-cv-text transition-colors cursor-pointer"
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
