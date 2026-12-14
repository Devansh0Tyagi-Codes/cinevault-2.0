import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Bookmark, Heart, Star, Clock, Film, Tv, Sparkles, Loader2 } from 'lucide-react';
import { DetailedMediaItem } from '@/types/details';
import { useVerdictStore } from '@/stores/verdict-store';
import { useMediaVaultStatus } from '@/hooks/useVault';
import VerdictBadge from '@/components/verdicts/VerdictBadge';
import { didComeFromDiscovery } from '@/components/common/ScrollManager';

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
  const { openVerdictModal } = useVerdictStore();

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
      className="relative pt-6 pb-16 border-b border-[#6D8795] bg-[#446879] overflow-hidden"
      aria-labelledby="media-detail-title"
    >
      {/* Top Back Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <button
          onClick={handleBackToDiscovery}
          className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-[#385665] border border-[#6D8795] text-xs font-mono font-bold text-[#E1E9ED] hover:text-white hover:border-white transition-all shadow-subtle cursor-pointer group"
          aria-label="Back to discovery feed"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>BACK TO DISCOVERY</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Hero Card Canvas */}
        <div className="relative rounded-2xl overflow-hidden border border-[#6D8795] bg-[#385665] shadow-card">
          {/* Full Bleed TMDB Backdrop with Blue-Grey Gradient Scrim */}
          {details.backdropUrl && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src={details.backdropUrl}
                alt={`${details.title} backdrop`}
                className="w-full h-full object-cover object-top opacity-40 scale-105 filter blur-[0.5px]"
              />
              {/* Complex gradient scrim to harmonize with #385665 and #446879 */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#385665] via-[#385665]/90 via-40% to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#385665] via-[#385665]/50 via-60% to-transparent" />
            </div>
          )}

          {/* Foreground Hero Content Container */}
          <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row gap-8 items-start">
            {/* Left Column: Official Poster Artwork */}
            <div className="w-48 sm:w-56 md:w-64 shrink-0 mx-auto md:mx-0 shadow-card">
              <div className="relative aspect-[2/3] w-full rounded-xl overflow-hidden border-2 border-white/80 bg-[#F4F4F1] shadow-2xl">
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
                <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-md bg-white text-[#304957] font-bold uppercase tracking-wider shadow-subtle">
                  {isMovie ? <Film className="h-3 w-3" /> : <Tv className="h-3 w-3" />}
                  <span>{details.mediaType}</span>
                </span>

                {/* Release Year */}
                <span className="px-2 py-0.5 rounded bg-[#446879] border border-[#6D8795] text-white">
                  {details.year}
                </span>

                {/* Runtime (Movie) or Seasons/Episodes (TV) */}
                {isMovie && details.runtimeFormatted && details.runtimeFormatted !== 'N/A' && (
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-[#446879] border border-[#6D8795] text-white">
                    <Clock className="h-3 w-3 text-[#C4D2D9]" />
                    <span>{details.runtimeFormatted}</span>
                  </span>
                )}

                {!isMovie && (
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-[#446879] border border-[#6D8795] text-white">
                    <span>{details.numberOfSeasons} {details.numberOfSeasons === 1 ? 'Season' : 'Seasons'}</span>
                    {details.numberOfEpisodes ? <span>• {details.numberOfEpisodes} Ep</span> : null}
                  </span>
                )}

                {/* Content Certification (With Non-Deceptive Region Label) */}
                {details.certification && (
                  <span className="px-2 py-0.5 rounded bg-[#446879] border border-[#6D8795] text-white font-bold">
                    {details.certification}
                  </span>
                )}

                {/* TMDB Official Score */}
                {details.tmdbRating > 0 && (
                  <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded bg-white text-[#202020] font-bold shadow-subtle">
                    <Star className="h-3.5 w-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                    <span>{details.tmdbRating}/10</span>
                    <span className="text-[10px] text-[#686868] font-normal">({details.tmdbVotes})</span>
                  </div>
                )}
              </div>

              {/* Title & Original Title */}
              <div className="space-y-1">
                <h1
                  id="media-detail-title"
                  className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight"
                >
                  {details.title}
                </h1>
                {details.originalTitle && (
                  <p className="font-mono text-xs text-[#C4D2D9]">
                    Original Title: <span className="text-white font-medium">{details.originalTitle}</span>
                  </p>
                )}
              </div>

              {/* Tagline */}
              {details.tagline && (
                <p className="font-sans text-sm sm:text-base italic text-[#E1E9ED] font-medium border-l-2 border-white/60 pl-3">
                  "{details.tagline}"
                </p>
              )}

              {/* Genres Pills */}
              {details.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {details.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="px-2.5 py-0.5 rounded-full bg-[#446879]/80 border border-[#6D8795] text-[11px] font-mono text-[#E1E9ED]"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Storyline Overview */}
              <div className="space-y-1 pt-1">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#C4D2D9]">
                  SYNOPSIS // OVERVIEW
                </h3>
                <p className="text-xs sm:text-sm text-[#E1E9ED] leading-relaxed max-w-3xl">
                  {details.overview}
                </p>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-3.5 pt-3">
                {/* Watch Trailer CTA */}
                {hasTrailer ? (
                  <button
                    onClick={onWatchTrailer}
                    className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-white hover:bg-[#E1E9ED] text-[#304957] font-display text-xs font-extrabold tracking-wider transition-all shadow-card cursor-pointer group"
                    aria-label="Jump to trailer section"
                  >
                    <Play className="h-3.5 w-3.5 fill-[#304957] text-[#304957] group-hover:scale-110 transition-transform" />
                    <span>WATCH TRAILER</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#446879]/50 border border-[#6D8795] text-[#C4D2D9] font-mono text-xs cursor-default">
                    <span>[ TRAILER UNLISTED ]</span>
                  </div>
                )}

                {/* Save to Watchlist CTA */}
                <button
                  type="button"
                  onClick={() => void handleSaveToggle()}
                  disabled={isUpdatingWatchlist}
                  className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl border text-xs font-display font-bold tracking-wide transition-all shadow-subtle cursor-pointer disabled:opacity-60 ${
                    isInWatchlist
                      ? 'bg-white text-[#304957] border-white'
                      : 'bg-transparent hover:bg-white/10 border-white text-white'
                  }`}
                  aria-pressed={isInWatchlist}
                >
                  {isUpdatingWatchlist ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bookmark
                      className={`h-3.5 w-3.5 ${
                        isInWatchlist ? 'fill-[#304957] text-[#304957]' : 'text-white'
                      }`}
                    />
                  )}
                  <span>{isInWatchlist ? 'SAVED TO WATCHLIST' : 'ADD TO WATCHLIST'}</span>
                </button>

                {/* Save to Favorites CTA */}
                <button
                  type="button"
                  onClick={() => void handleFavoriteToggle()}
                  disabled={isUpdatingFavorite}
                  className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl border text-xs font-display font-bold tracking-wide transition-all shadow-subtle cursor-pointer disabled:opacity-60 ${
                    isFavorite
                      ? 'bg-white text-[#304957] border-white'
                      : 'bg-transparent hover:bg-white/10 border-white text-white'
                  }`}
                  aria-pressed={isFavorite}
                >
                  {isUpdatingFavorite ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        isFavorite ? 'fill-[#304957] text-[#304957]' : 'text-white'
                      }`}
                    />
                  )}
                  <span>{isFavorite ? 'FAVORITED' : 'ADD TO FAVORITES'}</span>
                </button>

                {/* Cast Community Verdict CTA */}
                <button
                  onClick={handleOpenVerdict}
                  className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#527789] hover:bg-[#446879] border border-[#6D8795] text-xs font-mono font-bold text-white transition-all shadow-subtle cursor-pointer"
                  aria-label={`Cast community verdict for ${details.title}`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                  <span>CAST VERDICT</span>
                </button>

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
                  className="text-[11px] font-mono bg-[#446879] border border-[#6D8795] p-2.5 rounded-lg text-white animate-in fade-in duration-200 shadow-subtle inline-block"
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
