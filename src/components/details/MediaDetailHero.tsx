import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Bookmark, Star, Clock, Film, Tv, Sparkles, Loader2 } from 'lucide-react';
import { DetailedMediaItem } from '@/types/details';
import { useVerdictStore } from '@/stores/verdict-store';
import { useMediaVaultStatus } from '@/hooks/useVault';
import VerdictBadge from '@/components/verdicts/VerdictBadge';
import { didComeFromDiscovery } from '@/components/common/ScrollManager';
import { LiquidHeartButton, MagneticButton } from '@/components/motion';

interface MediaDetailHeroProps {
  details: DetailedMediaItem;
  hasTrailer?: boolean;
  onWatchTrailer?: () => void;
}

export default function MediaDetailHero({
  details,
  hasTrailer = false,
  onWatchTrailer,
}: MediaDetailHeroProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { openVerdictModal, getSummary } = useVerdictStore();
  const verdictSummary = getSummary(details.rawId, details.mediaType);

  const {
    isAuthenticated,
    isInWatchlist,
    isFavorite,
    isUpdatingWatchlist,
    isUpdatingFavorite,
    toggleWatchlist,
    toggleFavorite,
  } = useMediaVaultStatus(details.rawId, details.mediaType);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          notice: `Sign in to save "${details.title}" to your personal Watchlist.`,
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
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          notice: `Sign in to mark "${details.title}" as a Favorite.`,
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

  const handleOpenVerdict = () => {
    openVerdictModal({
      tmdbId: details.rawId,
      mediaType: details.mediaType,
      mediaTitle: details.title,
    });
  };

  const handleBackToDiscovery = () => {
    if (didComeFromDiscovery()) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const isMovie = details.mediaType === 'movie';

  return (
    <section
      className="relative pt-6 pb-16 border-b border-cv-border bg-cv-canvas overflow-hidden transition-colors duration-300"
      aria-labelledby="media-detail-title"
    >
      {/* Top Back Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <button
          type="button"
          onClick={handleBackToDiscovery}
          className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-cv-surface border border-cv-border text-xs font-mono font-bold text-cv-text-secondary hover:text-cv-text hover:border-cv-accent transition-all cursor-pointer group"
          aria-label="Back to discovery feed"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>BACK TO DISCOVERY</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Hero Card Canvas (Deep Cinema Scrim for Backdrop Contrast in Dark & Light Modes) */}
        <div className="relative rounded-2xl overflow-hidden border border-cv-border bg-cv-hero-bg shadow-cv-elevated">
          {/* Full Bleed TMDB Backdrop with Projection Gradient Scrim */}
          {details.backdropUrl && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src={details.backdropUrl}
                alt={`${details.title} backdrop`}
                className="w-full h-full object-cover object-top opacity-45 scale-105 filter blur-[0.5px]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-cv-hero-bg via-cv-hero-bg/90 via-40% to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-cv-hero-bg via-cv-hero-bg/55 via-60% to-transparent" />
            </div>
          )}

          {/* Foreground Hero Content Container */}
          <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row gap-8 items-start">
            {/* Left Column: Official Poster Artwork */}
            <div className="w-48 sm:w-56 md:w-64 shrink-0 mx-auto md:mx-0">
              <div className="relative aspect-[2/3] w-full rounded-xl overflow-hidden border border-white/25 bg-black/40 shadow-2xl">
                <img
                  src={details.posterUrl}
                  alt={`${details.title} poster`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right Column: Title, Metadata, Tagline, Overview & Actions */}
            <div className="flex-1 space-y-5 min-w-0">
              {/* Badges & Media Metadata Header */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                {/* Media Type Badge */}
                <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-md bg-cv-btn-primary text-cv-btn-primary-text font-bold uppercase tracking-wider">
                  {isMovie ? <Film className="h-3 w-3" /> : <Tv className="h-3 w-3" />}
                  <span>{details.mediaType}</span>
                </span>

                {/* Release Year */}
                <span className="px-2 py-0.5 rounded-md bg-black/50 border border-white/20 text-cv-hero-text">
                  {details.year}
                </span>

                {/* Runtime (Movie) or Seasons/Episodes (TV) */}
                {isMovie && details.runtimeFormatted && details.runtimeFormatted !== 'N/A' && (
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-black/50 border border-white/20 text-cv-hero-text">
                    <Clock className="h-3 w-3 text-cv-accent" />
                    <span>{details.runtimeFormatted}</span>
                  </span>
                )}

                {!isMovie && (
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-black/50 border border-white/20 text-cv-hero-text">
                    <span>{details.numberOfSeasons} {details.numberOfSeasons === 1 ? 'Season' : 'Seasons'}</span>
                    {details.numberOfEpisodes ? <span>• {details.numberOfEpisodes} Ep</span> : null}
                  </span>
                )}

                {/* Content Certification (With Non-Deceptive Region Label) */}
                {details.certification && (
                  <span className="px-2 py-0.5 rounded-md bg-black/50 border border-white/20 text-cv-hero-text font-bold">
                    {details.certification}
                  </span>
                )}

                {/* TMDB Official Score */}
                {details.tmdbRating > 0 && (
                  <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-white/10 backdrop-blur-sm border border-white/20 text-cv-hero-text font-bold">
                    <Star className="h-3.5 w-3.5 text-cv-accent fill-cv-accent" />
                    <span>{details.tmdbRating}/10</span>
                    <span className="text-[10px] text-cv-hero-muted font-normal">({details.tmdbVotes})</span>
                  </div>
                )}
              </div>

              {/* Title & Original Title */}
              <div className="space-y-1">
                <h1
                  id="media-detail-title"
                  className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium text-cv-hero-text tracking-tight leading-tight"
                >
                  {details.title}
                </h1>
                {details.originalTitle && (
                  <p className="font-mono text-xs text-cv-hero-muted">
                    Original Title: <span className="text-cv-hero-text font-medium">{details.originalTitle}</span>
                  </p>
                )}
              </div>

              {/* Tagline */}
              {details.tagline && (
                <p className="font-editorial text-base sm:text-lg italic text-cv-hero-muted font-normal border-l-2 border-cv-accent/70 pl-3">
                  "{details.tagline}"
                </p>
              )}

              {/* Genres Pills */}
              {details.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {details.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[11px] font-mono text-cv-hero-muted"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Storyline Overview */}
              <div className="space-y-1 pt-1">
                <h3 className="text-xs font-mono uppercase tracking-wider text-cv-accent">
                  SYNOPSIS // OVERVIEW
                </h3>
                <p className="text-xs sm:text-sm text-cv-hero-muted leading-relaxed max-w-3xl">
                  {details.overview}
                </p>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-3.5 pt-3">
                {/* Watch Trailer CTA (#3 Magnetic button) */}
                {hasTrailer ? (
                  <MagneticButton strength={6}>
                    <button
                      type="button"
                      onClick={onWatchTrailer}
                      className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-bold tracking-wider transition-all shadow-cv-card cursor-pointer group"
                      aria-label="Jump to trailer section"
                    >
                      <Play className="h-3.5 w-3.5 fill-current group-hover:scale-110 transition-transform" />
                      <span>WATCH TRAILER</span>
                    </button>
                  </MagneticButton>
                ) : (
                  <div className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-cv-hero-muted font-mono text-xs cursor-default">
                    <span>[ TRAILER UNLISTED ]</span>
                  </div>
                )}

                {/* Save to Watchlist CTA */}
                <button
                  type="button"
                  onClick={() => void handleSaveToggle()}
                  disabled={isUpdatingWatchlist}
                  className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl border text-xs font-sans font-bold tracking-wide transition-all cursor-pointer disabled:opacity-60 ${
                    isInWatchlist
                      ? 'bg-cv-accent/20 text-cv-hero-text border-cv-accent'
                      : 'bg-black/40 hover:bg-white/10 border-white/25 text-cv-hero-text'
                  }`}
                  aria-pressed={isInWatchlist}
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
                  <span>{isInWatchlist ? 'SAVED TO WATCHLIST' : 'ADD TO WATCHLIST'}</span>
                </button>

                {/* Save to Favorites CTA (#10 Liquid heart) */}
                <LiquidHeartButton
                  active={isFavorite}
                  disabled={isUpdatingFavorite}
                  variant="pill"
                  size="sm"
                  showLabel={isFavorite ? 'FAVORITED' : 'ADD TO FAVORITES'}
                  ariaLabel={isFavorite ? 'FAVORITED' : 'ADD TO FAVORITES'}
                  onClick={() => void handleFavoriteToggle()}
                  className={`text-xs font-sans font-bold tracking-wide ${
                    isFavorite
                      ? ''
                      : '!bg-black/40 hover:!bg-white/10 !border-white/25 !text-cv-hero-text hover:!border-cv-heart'
                  }`}
                />

                {/* Cast Community Verdict CTA (#3 Magnetic + Interactive Moctale Meter Pill) */}
                <MagneticButton strength={6}>
                  <button
                    type="button"
                    onClick={handleOpenVerdict}
                    className={`group relative overflow-hidden inline-flex items-center space-x-2 px-5 py-2.5 rounded-full border text-xs font-mono font-bold transition-all cursor-pointer ${
                      verdictSummary.userVerdict
                        ? 'bg-cv-accent/20 hover:bg-cv-accent/30 border-cv-accent text-cv-hero-text shadow-[0_0_20px_-4px_rgba(245,196,81,0.45)]'
                        : 'bg-white/10 hover:bg-cv-accent/20 border-cv-accent/55 hover:border-cv-accent text-cv-hero-text hover:shadow-[0_0_20px_-4px_rgba(245,196,81,0.4)]'
                    }`}
                    aria-label={`Cast community verdict for ${details.title}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-cv-accent animate-pulse shrink-0"
                    />
                    <Sparkles className="h-3.5 w-3.5 text-cv-accent group-hover:rotate-12 transition-transform" />
                    <span>
                      {verdictSummary.userVerdict
                        ? `VERDICT: ${verdictSummary.userVerdict.verdict.toUpperCase()}`
                        : 'CAST VERDICT'}
                    </span>
                    {verdictSummary.totalVerdicts > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-black/45 border border-white/15 text-[10px] text-cv-accent tabular-nums">
                        {verdictSummary.topVerdictPercentage}%
                      </span>
                    )}
                  </button>
                </MagneticButton>

                {/* Live Community Verdict Pill */}
                <div className="pt-0.5">
                  <VerdictBadge
                    tmdbId={details.rawId}
                    mediaType={details.mediaType}
                    mediaTitle={details.title}
                    size="sm"
                    hideWhenEmpty={true}
                  />
                </div>
              </div>

              {/* Toast Message */}
              {toastMessage && (
                <div
                  className="text-[11px] font-mono bg-cv-card-elevated border border-cv-accent/60 p-2.5 rounded-lg text-cv-text shadow-cv-subtle inline-block"
                  role="status"
                  aria-live="polite"
                >
                  {toastMessage}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
