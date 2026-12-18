import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Heart, Sparkles, Shield, ArrowRight, Star } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import {
  useFavorites,
  useSavedMediaDetails,
  useWatchlist,
} from '@/hooks/useVault';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import ErrorCard from '@/components/common/ErrorCard';
import { MagneticButton, VelocityTiltCard } from '@/components/motion';

export default function WatchlistTeaser() {
  const user = useAuthStore((state) => state.user);
  const watchlist = useWatchlist();
  const favorites = useFavorites();
  const previewRecords = watchlist.items.slice(0, 4);
  const hydratedPreview = useSavedMediaDetails(previewRecords);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="watchlist-teaser"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-cv-border bg-cv-canvas-alt transition-colors duration-300"
      aria-labelledby="vault-teaser-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-cv-card border border-cv-border p-6 sm:p-10 lg:p-12 text-cv-text shadow-cv-subtle">
          {user ? (
            <div className="space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-cv-border">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 text-[11px] font-sans font-medium uppercase tracking-[0.16em] text-cv-accent">
                    <span className="inline-block w-4 h-px bg-cv-accent" aria-hidden="true" />
                    <span>Watchlist Preview · Personal Vault</span>
                  </div>
                  <h2
                    id="vault-teaser-title"
                    className="font-editorial text-2xl sm:text-4xl font-medium tracking-[-0.015em] text-cv-text"
                  >
                    Build Your Private Film Archive
                  </h2>
                  <p className="font-sans text-sm text-cv-text-secondary leading-relaxed">
                    {watchlist.items.length} queued in Watchlist · {favorites.items.length} marked in Favorites. Synced via Supabase Row Level Security.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <MagneticButton>
                    <Link
                      to="/watchlist"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-semibold tracking-wider uppercase transition-colors"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>Open My Watchlist</span>
                    </Link>
                  </MagneticButton>
                  <Link
                    to="/favorites"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent/60 text-cv-text font-sans text-xs font-semibold tracking-wider uppercase transition-colors"
                  >
                    <Heart className="h-3.5 w-3.5 text-cv-heart" />
                    <span>Favorites</span>
                  </Link>
                </div>
              </div>

              {watchlist.isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="aspect-[2/3] rounded-xl bg-cv-surface border border-cv-border animate-pulse"
                    />
                  ))}
                </div>
              ) : watchlist.isError ? (
                <ErrorCard
                  title="Unable to Preview Watchlist"
                  message={
                    watchlist.error instanceof Error
                      ? watchlist.error.message
                      : 'Failed to load your saved titles.'
                  }
                  onRetry={() => void watchlist.refetch()}
                />
              ) : hydratedPreview.length === 0 ? (
                <div className="p-6 rounded-xl bg-cv-surface border border-cv-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-editorial text-lg font-medium text-cv-text">
                      Your Watchlist Is Ready
                    </h3>
                    <p className="font-sans text-xs text-cv-text-secondary">
                      Click the bookmark icon on any poster above to queue titles for your next screening.
                    </p>
                  </div>
                  <a
                    href="#trending"
                    className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-cv-accent hover:text-cv-accent-hover shrink-0"
                  >
                    <span>Browse Trending</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {hydratedPreview.map(({ record, details, isLoading: itemLoading }) => {
                    const key = `${record.media_type}:${record.tmdb_id}`;
                    const title = details?.title ?? `Title #${record.tmdb_id}`;
                    const posterSrc =
                      brokenImages[key] || !details?.posterUrl
                        ? getPlaceholderImageUri(title, 'poster')
                        : details.posterUrl;

                    return (
                      <VelocityTiltCard key={record.id} maxTilt={5} className="rounded-xl">
                        <Link
                          to={`/${record.media_type}/${record.tmdb_id}`}
                          className="group rounded-xl bg-cv-surface border border-cv-border hover:border-cv-accent/70 overflow-hidden transition-colors flex flex-col"
                        >
                          <div className="relative aspect-[2/3] w-full bg-cv-surface overflow-hidden">
                            {itemLoading && !details ? (
                              <div className="w-full h-full bg-cv-border/40 animate-pulse" />
                            ) : (
                              <img
                                src={posterSrc}
                                alt={`${title} poster`}
                                loading="lazy"
                                onError={() =>
                                  setBrokenImages((prev) => ({ ...prev, [key]: true }))
                                }
                                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                              />
                            )}
                          </div>
                          <div className="p-3 space-y-1">
                            <p className="font-sans text-xs font-semibold text-cv-text group-hover:text-cv-accent truncate">
                              {title}
                            </p>
                            <div className="flex items-center justify-between text-[11px] font-sans text-cv-text-muted tabular-nums">
                              <span>{details?.year || record.media_type.toUpperCase()}</span>
                              {details && details.tmdbRating > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-cv-accent">
                                  <Star className="h-2.5 w-2.5 fill-cv-accent" />
                                  <span>{details.tmdbRating}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </VelocityTiltCard>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center gap-2 text-[11px] font-sans font-medium uppercase tracking-[0.16em] text-cv-accent">
                  <span className="inline-block w-4 h-px bg-cv-accent" aria-hidden="true" />
                  <span>Watchlist Preview · Personal Cinema Vault</span>
                </div>

                <h2
                  id="vault-teaser-title"
                  className="font-editorial text-2xl sm:text-4xl font-medium tracking-[-0.015em] text-cv-text"
                >
                  Build Your Private Film Archive
                </h2>

                <p className="font-sans text-sm text-cv-text-secondary leading-relaxed max-w-2xl">
                  Curate your personal watchlist, mark all-time favorites, publish ratings and reviews, and keep your film queue synchronized across devices.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs font-sans text-cv-text-secondary">
                  <div className="flex items-center gap-2">
                    <Bookmark className="h-4 w-4 text-cv-accent shrink-0" />
                    <span>Personal Watchlist</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-cv-accent shrink-0" />
                    <span>Reviews &amp; Verdicts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-cv-accent shrink-0" />
                    <span>Supabase Cloud Sync</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
                <MagneticButton className="w-full">
                  <Link
                    to="/login"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-semibold tracking-wider uppercase transition-colors"
                  >
                    <span>Sign In to Sync Vault</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </MagneticButton>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent/60 text-cv-text font-sans text-xs font-semibold tracking-wider uppercase transition-colors"
                >
                  Create Free Account
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
