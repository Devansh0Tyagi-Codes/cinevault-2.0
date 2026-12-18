import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Star, Bookmark, Calendar, Loader2 } from 'lucide-react';
import { LiquidHeartButton, VelocityTiltCard } from '@/components/motion';
import { NormalizedMediaItem } from '@/types/media';
import VerdictBadge from '@/components/verdicts/VerdictBadge';
import { useMediaVaultStatus } from '@/hooks/useVault';
import { getPlaceholderImageUri } from '@/services/tmdb/images';

interface MovieCardProps {
  item: NormalizedMediaItem;
  rank?: number;
  badgeLabel?: string;
  badgeType?: 'theatrical' | 'ott' | 'upcoming';
  countdownDays?: number;
  showReleaseDate?: boolean;
  surface?: 'light' | 'dark';
}

function formatShortReleaseDate(dateStr: string): string {
  if (!dateStr || dateStr === 'Date Unannounced' || dateStr === 'Air Date Unannounced') {
    return 'TBA';
  }
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return dateStr;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function MovieCard({
  item,
  rank,
  badgeLabel,
  countdownDays,
  showReleaseDate = false,
  surface = 'light',
}: MovieCardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [hasImageError, setHasImageError] = useState(false);
  const {
    isAuthenticated,
    isInWatchlist,
    isFavorite,
    isUpdatingWatchlist,
    isUpdatingFavorite,
    toggleWatchlist,
    toggleFavorite,
  } = useMediaVaultStatus(item.rawId, item.mediaType);

  const isDark = surface === 'dark';

  const handleWatchlistClick = async () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          notice: `Sign in to save "${item.title}" to your personal Watchlist.`,
        },
      });
      return;
    }

    try {
      await toggleWatchlist();
    } catch {
      // Query and button feedback recover cleanly on retry
    }
  };

  const handleFavoriteClick = async () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          notice: `Sign in to mark "${item.title}" as a Favorite.`,
        },
      });
      return;
    }

    try {
      await toggleFavorite();
    } catch {
      // Query and button feedback recover cleanly on retry
    }
  };

  const fallbackUri = getPlaceholderImageUri(item.title, 'poster');
  const imageSrc = hasImageError || !item.posterUrl ? fallbackUri : item.posterUrl;

  return (
    <VelocityTiltCard className="h-full rounded-xl">
      <article
        className={`group relative flex flex-col h-full rounded-xl border overflow-hidden transition-all duration-300 ${
          isDark
            ? 'bg-cv-card border-cv-border hover:border-cv-accent/75 text-cv-text shadow-cv-subtle'
            : 'bg-cv-card border-cv-border hover:border-cv-accent/75 text-cv-text shadow-cv-subtle'
        }`}
      >
      {/* Poster Media Frame (Strict 2:3 Aspect Ratio) */}
      <div
        className={`relative aspect-[2/3] w-full overflow-hidden ${
          'bg-cv-surface'
        }`}
      >
        <Link
          to={`/${item.mediaType}/${item.rawId}`}
          className="block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cv-accent"
          aria-label={`View details for ${item.title}`}
        >
          <img
            src={imageSrc}
            alt={`${item.title} poster`}
            loading="lazy"
            onError={() => setHasImageError(true)}
            className="w-full h-full object-cover object-center group-hover:scale-[1.025] transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Subtle bottom scrim for button contrast */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
          aria-hidden="true"
        />

        {/* Top Markers */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-10 pointer-events-none">
          {rank !== undefined ? (
            <span className="px-2 py-0.5 rounded-md bg-black/80 border border-white/15 text-cv-hero-text font-sans font-semibold text-[11px] tabular-nums">
              #{rank}
            </span>
          ) : badgeLabel ? (
            <span className="px-2 py-0.5 rounded-md bg-black/80 border border-white/15 text-cv-hero-muted font-sans font-medium text-[10px] uppercase tracking-[0.1em]">
              {badgeLabel}
            </span>
          ) : (
            <span />
          )}

          {item.tmdbRating > 0 && (
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/80 border border-white/15 text-[11px] font-sans font-semibold text-cv-hero-text tabular-nums">
              <Star className="h-3 w-3 text-cv-accent fill-cv-accent" />
              <span>{item.tmdbRating}</span>
            </div>
          )}
        </div>

        {/* Countdown Marker (only when real future days are available) */}
        {countdownDays !== undefined && (
          <div className="absolute bottom-2.5 left-2.5 z-10 px-2 py-0.5 rounded-md bg-black/80 border border-cv-accent/60 text-[10px] font-sans text-cv-accent font-medium flex items-center gap-1 pointer-events-none">
            <Calendar className="h-2.5 w-2.5" />
            <span>In {countdownDays}d</span>
          </div>
        )}

        {/* Quick Vault Actions (Favorites + Watchlist) */}
        <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5">
          <LiquidHeartButton
            active={isFavorite}
            disabled={isUpdatingFavorite}
            onClick={() => void handleFavoriteClick()}
            title={isFavorite ? 'Favorited — Click to remove' : 'Add to Favorites'}
            ariaLabel={
              isFavorite
                ? `Remove ${item.title} from Favorites`
                : `Add ${item.title} to Favorites`
            }
            size="sm"
            variant="icon"
            className={
              isFavorite
                ? 'rounded-md'
                : 'rounded-md !bg-black/75 !border-white/20 !text-cv-hero-muted hover:!text-cv-heart hover:!border-cv-heart/70'
            }
          />

          <button
            type="button"
            onClick={() => void handleWatchlistClick()}
            disabled={isUpdatingWatchlist}
            aria-pressed={isInWatchlist}
            className={`p-1.5 rounded-sm border transition-colors cursor-pointer disabled:opacity-60 ${
              isInWatchlist
                ? 'bg-cv-btn-primary border-cv-btn-primary text-cv-btn-primary-text'
                : 'bg-black/70 border-white/20 text-cv-hero-muted hover:text-cv-hero-text hover:border-cv-accent'
            }`}
            title={isInWatchlist ? 'In Watchlist — Click to remove' : 'Add to Watchlist'}
            aria-label={
              isInWatchlist
                ? `Remove ${item.title} from Watchlist`
                : `Save ${item.title} to Watchlist`
            }
          >
            {isUpdatingWatchlist ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Bookmark className={`h-3.5 w-3.5 ${isInWatchlist ? 'fill-current' : ''}`} />
            )}
          </button>
        </div>
      </div>

      {/* Card Metadata Outside Poster */}
      <div className="p-3.5 flex flex-col justify-between flex-1 gap-2">
        <div className="space-y-1">
          <Link
            to={`/${item.mediaType}/${item.rawId}`}
            className="block focus:outline-none focus-visible:underline after:content-[''] after:absolute after:inset-0 after:z-[5]"
          >
            <h4
              className={`font-sans text-sm font-semibold line-clamp-1 transition-colors ${
                'text-cv-text group-hover:text-cv-accent'
              }`}
            >
              {item.title}
            </h4>
          </Link>

          <p
            className={`text-xs font-sans flex items-center flex-wrap gap-x-1.5 tabular-nums ${
              'text-cv-text-muted'
            }`}
          >
            <span>{item.year}</span>
            {item.genreNames.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[120px]">{item.genreNames[0]}</span>
              </>
            )}
          </p>

          {showReleaseDate && (
            <p
              className={`text-[11px] font-sans font-medium flex items-center gap-1 pt-0.5 ${
                'text-cv-accent'
              }`}
            >
              <Calendar className="h-3 w-3 shrink-0" />
              <span>{formatShortReleaseDate(item.releaseDate)}</span>
            </p>
          )}
        </div>

        {/* Community Verdict Action / Consensus */}
        <div className="pt-1 relative z-20">
          <VerdictBadge
            tmdbId={item.rawId}
            mediaType={item.mediaType}
            mediaTitle={item.title}
            size="sm"
            surface={surface}
          />
        </div>
      </div>
      </article>
    </VelocityTiltCard>
  );
}
