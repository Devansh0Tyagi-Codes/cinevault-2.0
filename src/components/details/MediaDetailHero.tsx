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
      className="relative pt-6 pb-14 border-b border-cv-border bg-cv-canvas overflow-hidden"
      aria-labelledby="media-detail-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5">
        <button
          type="button"
          onClick={handleBackToDiscovery}
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-cv-card hover:bg-cv-surface border border-cv-border hover:border-cv-border-strong text-xs font-mono font-medium text-cv-text-secondary hover:text-cv-text transition-colors cursor-pointer group"
          aria-label="Back to discovery feed"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>BACK TO DISCOVERY</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden border border-cv-border bg-cv-card shadow-cv-elevated">
          {/* Atmospheric Monochrome Scrim Behind Clean Content */}
          {details.backdropUrl && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src={details.backdropUrl}
                alt={`${details.title} backdrop`}
                className="w-full h-full object-cover object-top opacity-35 scale-105 filter saturate-75"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-cv-canvas via-cv-canvas/92 via-45% to-cv-canvas/65" />
              <div className="absolute inset-0 bg-gradient-to-t from-cv-canvas via-cv-canvas/60 via-60% to-transparent" />
            </div>
          )}

          <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row gap-8 items-start">
            {/* Official Poster Frame */}
            <div className="w-48 sm:w-56 md:w-64 shrink-0 mx-auto md:mx-0">
              <div className="relative aspect-[2/3] w-full rounded-xl overflow-hidden border border-cv-border-strong bg-cv-surface shadow-cv-card">
                <img
                  src={details.posterUrl}
                  alt={`${details.title} poster`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Detail Copy & Studio Actions */}
            <div className="flex-1 space-y-5 min-w-0">
              {/* Clean Borderless Editorial Metadata Line */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] font-sans font-medium text-zinc-300 tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-400">
                  {isMovie ? <Film className="h-3.5 w-3.5" /> : <Tv className="h-3.5 w-3.5" />}
                  <span>{details.mediaType}</span>
                </span>

                <span className="text-zinc-600" aria-hidden="true">·</span>

                <span className="text-zinc-200">{details.year}</span>

                {isMovie && details.runtimeFormatted && details.runtimeFormatted !== 'N/A' && (
                  <>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 text-zinc-300">
                      <Clock className="h-3.5 w-3.5 text-zinc-500" />
                      <span>{details.runtimeFormatted}</span>
                    </span>
                  </>
                )}

                {!isMovie && (
                  <>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-zinc-300">
                      <span>{details.numberOfSeasons} {details.numberOfSeasons === 1 ? 'Season' : 'Seasons'}</span>
                      {details.numberOfEpisodes ? <span>• {details.numberOfEpisodes} Ep</span> : null}
                    </span>
                  </>
                )}

                {details.certification && (
                  <>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <span className="text-zinc-200 font-semibold tracking-wide">
                      {details.certification}
                    </span>
                  </>
                )}

                {details.tmdbRating > 0 && (
                  <>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <div className="inline-flex items-center gap-1.5 text-white font-semibold">
                      <Star className="h-3.5 w-3.5 text-cv-amber fill-cv-amber" />
                      <span>{details.tmdbRating}/10</span>
                      <span className="text-xs text-zinc-400 font-normal">({details.tmdbVotes})</span>
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-1.5">
                <h1
                  id="media-detail-title"
                  className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.08]"
                >
                  {details.title}
                </h1>
                {details.originalTitle && (
                  <p className="font-sans text-xs text-zinc-400">
                    Original Title: <span className="text-zinc-200 font-medium">{details.originalTitle}</span>
                  </p>
                )}
              </div>

              {details.tagline && (
                <p className="font-serif text-base sm:text-lg italic text-zinc-300 border-l-2 border-white/20 pl-3.5">
                  "{details.tagline}"
                </p>
              )}

              {details.genres.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans font-medium text-zinc-300 pt-0.5">
                  {details.genres.map((genre, idx) => (
                    <span key={genre.id} className="inline-flex items-center gap-2">
                      {idx > 0 && (
                        <span className="text-zinc-600" aria-hidden="true">·</span>
                      )}
                      <span>{genre.name}</span>
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-1.5 pt-1">
                <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Overview
                </h3>
                <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-3xl">
                  {details.overview}
                </p>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {hasTrailer ? (
                  <MagneticButton strength={5}>
                    <button
                      type="button"
                      onClick={onWatchTrailer}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-semibold tracking-wide transition-colors cursor-pointer group"
                      aria-label="Jump to trailer section"
                    >
                      <Play className="h-3.5 w-3.5 fill-current group-hover:scale-110 transition-transform" />
                      <span>WATCH TRAILER</span>
                    </button>
                  </MagneticButton>
                ) : (
                  <div className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-white/[0.04] text-zinc-400 font-sans font-medium text-xs cursor-default">
                    <span>[ TRAILER UNLISTED ]</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void handleSaveToggle()}
                  disabled={isUpdatingWatchlist}
                  className={`inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg border text-xs font-sans font-semibold tracking-wide transition-colors cursor-pointer disabled:opacity-60 ${
                    isInWatchlist
                      ? 'bg-cv-cobalt/15 text-cv-text border-cv-cobalt/50'
                      : 'bg-cv-surface hover:bg-cv-surface-hover border-cv-border-strong text-cv-text'
                  }`}
                  aria-pressed={isInWatchlist}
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
                  <span>{isInWatchlist ? 'SAVED TO WATCHLIST' : 'ADD TO WATCHLIST'}</span>
                </button>

                <LiquidHeartButton
                  active={isFavorite}
                  disabled={isUpdatingFavorite}
                  variant="pill"
                  size="sm"
                  showLabel={isFavorite ? 'FAVORITED' : 'ADD TO FAVORITES'}
                  ariaLabel={isFavorite ? 'FAVORITED' : 'ADD TO FAVORITES'}
                  onClick={() => void handleFavoriteToggle()}
                  className={`text-xs font-sans font-semibold tracking-wide rounded-lg ${
                    isFavorite
                      ? ''
                      : '!bg-cv-surface hover:!bg-cv-surface-hover !border-cv-border-strong !text-cv-text'
                  }`}
                />

                {/* Cast Verdict Trigger */}
                <MagneticButton strength={5}>
                  <button
                    type="button"
                    onClick={handleOpenVerdict}
                    className={`group relative overflow-hidden inline-flex items-center space-x-2 px-4 py-2.5 rounded-full border text-xs font-sans font-semibold tracking-wide transition-colors cursor-pointer ${
                      verdictSummary.userVerdict
                        ? 'bg-cv-amber/15 hover:bg-cv-amber/20 border-cv-amber/40 text-cv-text'
                        : 'bg-cv-surface hover:bg-cv-surface-hover border-cv-border-strong hover:border-white/35 text-cv-text'
                    }`}
                    aria-label={`Cast community verdict for ${details.title}`}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-cv-amber shrink-0" />
                    <span>
                      {verdictSummary.userVerdict
                        ? `VERDICT: ${verdictSummary.userVerdict.verdict.toUpperCase()}`
                        : 'CAST VERDICT'}
                    </span>
                    {verdictSummary.totalVerdicts > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-white/10 text-[10px] text-zinc-200 tabular-nums">
                        {verdictSummary.topVerdictPercentage}%
                      </span>
                    )}
                  </button>
                </MagneticButton>

                <div>
                  <VerdictBadge
                    tmdbId={details.rawId}
                    mediaType={details.mediaType}
                    mediaTitle={details.title}
                    size="sm"
                    hideWhenEmpty={true}
                  />
                </div>
              </div>

              {toastMessage && (
                <div
                  className="text-xs font-sans bg-cv-card-elevated border border-cv-border-strong p-2.5 rounded-lg text-cv-text shadow-cv-subtle inline-block"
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
