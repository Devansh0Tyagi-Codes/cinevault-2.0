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
      className="group snap-start shrink-0 w-[112px] sm:w-[120px] lg:w-[calc((100%-36px)/4)] flex flex-col gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent rounded-md"
      aria-label={`View details for ${item.title}`}
    >
      <div className="relative aspect-[2/3] w-full rounded-md overflow-hidden border border-white/15 group-hover:border-cv-accent bg-cv-hero-bg transition-colors">
        <img
          src={src}
          alt={`${item.title} poster`}
          loading="eager"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
        />
        {item.tmdbRating > 0 && (
          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-sm bg-black/80 border border-white/15 text-[10px] font-sans font-semibold text-cv-hero-text tabular-nums flex items-center gap-0.5">
            <Star className="h-2.5 w-2.5 text-cv-accent fill-cv-accent" />
            <span>{item.tmdbRating}</span>
          </span>
        )}
      </div>
      <div className="space-y-0.5 min-w-0">
        <p className="font-sans text-xs font-medium text-cv-hero-text group-hover:text-cv-accent transition-colors line-clamp-1">
          {item.title}
        </p>
        <p className="font-sans text-[11px] text-cv-hero-muted/75 tabular-nums">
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
        className="relative py-8 bg-cv-hero-bg border-b border-cv-border"
        aria-label="Loading featured spotlight"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MediaSkeleton
            aspectRatio="2.39/1"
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
        className="py-10 bg-cv-hero-bg border-b border-cv-border"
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
      className="scroll-mt-16 relative bg-cv-hero-bg border-b border-cv-border overflow-hidden"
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

        {/* Editorial Cinema Projection Vignettes */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-cv-hero-bg via-cv-hero-bg/75 to-cv-hero-bg/30 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="hidden lg:block absolute inset-0 bg-gradient-to-r from-cv-hero-bg via-cv-hero-bg/70 via-45% to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Hero Foreground Container */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pb-10 lg:pb-12 space-y-6">
          {data?.isMockMode && <MockModeBadge />}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            {/* Left Column: Featured Movie Editorial Presentation */}
            <div className="lg:col-span-7 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-sans font-medium uppercase tracking-[0.16em] text-cv-accent">
                <span className="inline-block w-4 h-px bg-cv-accent" aria-hidden="true" />
                <span>Featured Selection</span>
                <span className="text-cv-hero-muted/50" aria-hidden="true">·</span>
                <span className="text-cv-hero-muted">Trending #1</span>
              </div>

              <h1
                id="hero-title"
                className="font-editorial text-3xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.02em] text-cv-hero-text leading-[1.05] text-balance"
              >
                {heroItem.title}
              </h1>

              {/* Metadata Line: Release Year, Genre, Rating & Community Verdict */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm font-sans text-cv-hero-muted">
                <span className="font-medium text-cv-hero-text tabular-nums">
                  {heroItem.year}
                </span>

                {heroItem.genreNames.length > 0 && (
                  <>
                    <span className="text-cv-accent/70" aria-hidden="true">·</span>
                    <span>{heroItem.genreNames.slice(0, 3).join(' · ')}</span>
                  </>
                )}

                {heroItem.tmdbRating > 0 && (
                  <>
                    <span className="text-cv-accent/70" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-cv-hero-text tabular-nums">
                      <Star className="h-3.5 w-3.5 text-cv-accent fill-cv-accent" />
                      <span>{heroItem.tmdbRating}/10</span>
                    </span>
                  </>
                )}

                <span className="text-cv-accent/70" aria-hidden="true">·</span>
                <VerdictBadge
                  tmdbId={heroItem.rawId}
                  mediaType={heroItem.mediaType}
                  mediaTitle={heroItem.title}
                  size="sm"
                  surface="dark"
                />
              </div>

              {/* Short Overview */}
              <p className="font-sans text-sm sm:text-[15px] text-cv-hero-muted/95 leading-relaxed line-clamp-3 max-w-2xl">
                {heroItem.synopsis}
              </p>

              {/* Primary & Vault Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {primaryTrailer && (
                  <MagneticButton strength={6}>
                    <button
                      type="button"
                      onClick={() => setIsTrailerOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Watch Trailer</span>
                    </button>
                  </MagneticButton>
                )}

                <MagneticButton strength={6}>
                  <Link
                    to={`/${heroItem.mediaType}/${heroItem.rawId}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-cv-hero-text font-sans text-xs font-semibold tracking-wider uppercase backdrop-blur-sm transition-colors"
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
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-sans font-medium backdrop-blur-sm transition-colors cursor-pointer disabled:opacity-60 ${
                    isInWatchlist
                      ? 'bg-cv-accent/20 border-cv-accent text-cv-hero-text'
                      : 'bg-black/45 hover:bg-black/65 border-white/20 hover:border-cv-accent/70 text-cv-hero-muted hover:text-cv-hero-text'
                  }`}
                >
                  {isUpdatingWatchlist ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bookmark
                      className={`h-3.5 w-3.5 text-cv-accent ${
                        isInWatchlist ? 'fill-current' : ''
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
                  className={
                    isFavorite
                      ? ''
                      : '!bg-black/45 hover:!bg-black/65 !border-white/20 !text-cv-hero-muted hover:!text-cv-hero-text'
                  }
                />
              </div>

              {toastMessage && (
                <div
                  role="status"
                  className="inline-block text-xs font-sans bg-cv-card-elevated border border-cv-accent/60 px-3 py-2 rounded-lg text-cv-text shadow-cv-subtle"
                >
                  {toastMessage}
                </div>
              )}
            </div>

            {/* Desktop Horizontal Trending Poster Rail Alongside Featured Movie */}
            {railItems.length > 0 && (
              <div className="hidden lg:block lg:col-span-5 min-w-0">
                <div className="p-4 rounded-xl bg-black/55 backdrop-blur-md border border-white/15 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/15 pb-2">
                    <span className="text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-cv-accent">
                      Trending This Week
                    </span>
                    <a
                      href="#trending"
                      className="text-[11px] font-sans text-cv-hero-muted hover:text-cv-hero-text transition-colors"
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
        <div className="lg:hidden bg-cv-canvas-alt border-t border-cv-border px-4 sm:px-6 py-4 transition-colors duration-300">
          <div className="max-w-7xl mx-auto space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-cv-accent">
                Also Trending This Week
              </span>
              <a
                href="#trending"
                className="text-[11px] font-sans text-cv-text-secondary hover:text-cv-text"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cv-overlay/85 backdrop-blur-sm"
          onClick={() => setIsTrailerOpen(false)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl bg-cv-card-elevated border border-cv-border-strong overflow-hidden shadow-cv-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-cv-border bg-cv-surface">
              <div className="min-w-0">
                <p className="text-[10px] font-sans uppercase tracking-[0.14em] text-cv-accent">
                  Official Trailer
                </p>
                <h3
                  id="hero-trailer-modal-title"
                  className="font-editorial text-lg font-medium text-cv-text truncate"
                >
                  {heroItem.title} — {primaryTrailer.name}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`https://www.youtube.com/watch?v=${primaryTrailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cv-card border border-cv-border hover:border-cv-accent text-xs font-sans text-cv-text-secondary hover:text-cv-text transition-colors"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsTrailerOpen(false)}
                  aria-label="Close trailer"
                  className="p-1.5 rounded-lg bg-cv-card border border-cv-border hover:border-cv-accent text-cv-text-secondary hover:text-cv-text transition-colors cursor-pointer"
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
