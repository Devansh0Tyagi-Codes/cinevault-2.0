import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Tv, ExternalLink, Globe, AlertCircle, Info } from 'lucide-react';
import { useWatchProviders } from '@/hooks/useMediaDetails';
import { MediaType } from '@/types/media';
import { WatchProvider } from '@/types/details';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import { SkeletonHandoff } from '@/components/motion';

interface WhereToWatchProps {
  id: number | string | undefined;
  mediaType: MediaType;
  title: string;
}

const SUPPORTED_REGIONS = [
  { code: 'IN', label: 'India', flag: '🇮🇳' },
  { code: 'US', label: 'United States', flag: '🇺🇸' },
  { code: 'GB', label: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', label: 'Canada', flag: '🇨🇦' },
  { code: 'AU', label: 'Australia', flag: '🇦🇺' },
];

export default function WhereToWatch({ id, mediaType, title }: WhereToWatchProps) {
  const prefersReducedMotion = useReducedMotion();
  const [region, setRegion] = useState('IN');
  const [logoErrors, setLogoErrors] = useState<Record<number, boolean>>({});

  const { data, isLoading, isError, error, refetch } = useWatchProviders(id, mediaType, region);

  const handleLogoError = (providerId: number) => {
    setLogoErrors((prev) => ({ ...prev, [providerId]: true }));
  };

  const providers = data?.providers;
  const currentRegionMeta = SUPPORTED_REGIONS.find((r) => r.code === region) || {
    code: region,
    label: region,
    flag: '🌐',
  };

  const hasFlatrate = (providers?.flatrate?.length ?? 0) > 0;
  const hasRent = (providers?.rent?.length ?? 0) > 0;
  const hasBuy = (providers?.buy?.length ?? 0) > 0;
  const hasAnyProviders = hasFlatrate || hasRent || hasBuy;

  const renderProviderGrid = (list: WatchProvider[], categoryLabel: string) => (
    <div className="space-y-3">
      <div className="flex items-center space-x-2 text-xs font-mono font-bold text-cv-text uppercase tracking-wider">
        <span className="h-2 w-2 rounded-full bg-cv-accent inline-block" />
        <span>{categoryLabel}</span>
        <span className="text-cv-text-muted font-normal">({list.length})</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {list.map((provider) => {
          const hasError = logoErrors[provider.id];
          const logoSrc =
            hasError || !provider.logoUrl
              ? getPlaceholderImageUri(provider.name, 'logo')
              : provider.logoUrl;

          return (
            <div
              key={`${categoryLabel}-${provider.id}`}
              className="flex items-center space-x-3 p-3 rounded-xl bg-cv-card border border-cv-border hover:border-cv-accent/70 shadow-cv-subtle transition-all text-cv-text"
            >
              <div className="h-10 w-10 rounded-lg overflow-hidden shrink-0 border border-cv-border bg-cv-surface flex items-center justify-center">
                <img
                  src={logoSrc}
                  alt={`${provider.name} logo`}
                  onError={() => handleLogoError(provider.id)}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-sans text-xs font-bold text-cv-text truncate">
                  {provider.name}
                </h4>
                <p className="text-[10px] font-mono text-cv-text-muted uppercase truncate">
                  Verified
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      id="where-to-watch"
      className="py-14 border-b border-cv-border bg-cv-canvas-alt transition-colors duration-300"
      aria-labelledby="watch-providers-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header & Region Selector with Tap Pill Glide (#4) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-cv-border">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-cv-accent uppercase tracking-wider">
              <Tv className="h-3.5 w-3.5" />
              <span>STREAMING AVAILABILITY // WHERE TO WATCH</span>
            </div>
            <h2
              id="watch-providers-heading"
              className="font-editorial text-2xl sm:text-3xl font-medium text-cv-text tracking-tight mt-1"
            >
              Where to Watch
            </h2>
          </div>

          {/* Region Switcher Pills (layoutId gliding capsule + accessible aria-pressed) */}
          <div className="flex flex-wrap items-center gap-1 bg-cv-surface p-1 rounded-xl border border-cv-border text-xs font-mono self-start sm:self-auto">
            <div className="px-2 py-1 text-[11px] text-cv-text-muted flex items-center space-x-1">
              <Globe className="h-3 w-3 text-cv-accent" />
              <span>REGION:</span>
            </div>
            {SUPPORTED_REGIONS.map((r) => {
              const isSelected = region === r.code;
              return (
                <button
                  key={r.code}
                  type="button"
                  onClick={() => setRegion(r.code)}
                  className={`relative px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 ${
                    isSelected
                      ? 'text-cv-btn-primary-text font-bold'
                      : 'text-cv-text-secondary hover:text-cv-text'
                  }`}
                  aria-pressed={isSelected}
                  aria-label={`Select region ${r.label}`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'where-to-watch-region-pill'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-cv-btn-primary shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{r.code}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Body: Loading, Error, Providers or Empty State */}
        {isError ? (
          <ErrorCard
            title="Streaming Availability Unavailable"
            message={error instanceof Error ? error.message : 'Could not retrieve watch providers from TMDB.'}
            onRetry={() => refetch()}
          />
        ) : (
          <SkeletonHandoff
            isLoading={isLoading}
            contentKey="where-to-watch-content"
            skeleton={
              <div className="space-y-4">
                <div className="h-5 w-40 bg-cv-surface rounded animate-pulse" />
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <MediaSkeleton key={i} aspectRatio="3/4" className="w-full h-16 rounded-xl" />
                  ))}
                </div>
              </div>
            }
          >
            {hasAnyProviders && providers ? (
              <div className="space-y-8">
                {hasFlatrate && renderProviderGrid(providers.flatrate, 'Stream')}
                {hasRent && renderProviderGrid(providers.rent, 'Rent')}
                {hasBuy && renderProviderGrid(providers.buy, 'Buy')}

                {/* JustWatch External Deep Link */}
                {providers.link && (
                  <div className="pt-2">
                    <a
                      href={providers.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-mono text-xs font-bold transition-all shadow-cv-subtle cursor-pointer"
                      aria-label="View complete streaming options on JustWatch"
                    >
                      <span>VIEW FULL DETAILS ON JUSTWATCH</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            ) : (
              /* Graceful Empty State (Never invent provider data) */
              <div className="p-8 rounded-2xl border border-dashed border-cv-border-strong bg-cv-card/60 text-center space-y-3 max-w-2xl mx-auto shadow-cv-subtle">
                <div className="inline-flex p-3 rounded-full bg-cv-surface text-cv-accent">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <h3 className="font-editorial text-lg font-medium text-cv-text">
                  No Providers Registered in {currentRegionMeta.label}
                </h3>
                <p className="font-mono text-xs text-cv-text-secondary leading-relaxed">
                  No streaming, rental, or purchase options are currently registered in TMDB's registry for <strong className="text-cv-text">{title}</strong> in {currentRegionMeta.label} ({region}). Availability is refreshed dynamically.
                </p>
                {providers?.link && (
                  <div className="pt-2">
                    <a
                      href={providers.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 text-xs font-mono text-cv-accent underline hover:text-cv-accent-hover"
                    >
                      <span>Check JustWatch directory for future updates</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            )}
          </SkeletonHandoff>
        )}

        {/* Required TMDB & JustWatch Attribution Banner */}
        <div className="p-4 rounded-xl bg-cv-card border border-cv-border flex items-start space-x-3 text-xs text-cv-text-secondary font-mono shadow-cv-subtle">
          <Info className="h-4 w-4 text-cv-accent shrink-0 mt-0.5" />
          <div className="space-y-0.5 leading-relaxed">
            <span className="font-bold text-cv-text">JUSTWATCH & TMDB DATA ATTRIBUTION</span>
            <p>
              Streaming availability data is provided courtesy of JustWatch via The Movie Database (TMDB) API. CineVault does not host, stream, or sell digital media content directly. Provider catalogs and regional rights are subject to change by respective licensing entities.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
