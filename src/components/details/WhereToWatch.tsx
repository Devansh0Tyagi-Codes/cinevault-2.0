import { useState } from 'react';
import { Tv, ExternalLink, Globe, AlertCircle, Info } from 'lucide-react';
import { useWatchProviders } from '@/hooks/useMediaDetails';
import { MediaType } from '@/types/media';
import { WatchProvider } from '@/types/details';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';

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
      <div className="flex items-center space-x-2 text-xs font-mono font-bold text-white uppercase tracking-wider">
        <span className="h-2 w-2 rounded-full bg-white inline-block" />
        <span>{categoryLabel}</span>
        <span className="text-[#C4D2D9] font-normal">({list.length})</span>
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
              className="flex items-center space-x-3 p-3 rounded-xl bg-white border border-[#DEDFDC] hover:border-[#6D8795] shadow-card hover:shadow-card-hover transition-all text-[#202020]"
            >
              <div className="h-10 w-10 rounded-lg overflow-hidden shrink-0 border border-[#DEDFDC] bg-[#F4F4F1] flex items-center justify-center">
                <img
                  src={logoSrc}
                  alt={`${provider.name} logo`}
                  onError={() => handleLogoError(provider.id)}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-display text-xs font-bold text-[#202020] truncate">
                  {provider.name}
                </h4>
                <p className="text-[10px] font-mono text-[#686868] uppercase truncate">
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
      className="py-14 border-b border-[#6D8795] bg-[#385665]"
      aria-labelledby="watch-providers-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header & Region Selector */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#6D8795]">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#C4D2D9] uppercase tracking-wider">
              <Tv className="h-3.5 w-3.5" />
              <span>STREAMING AVAILABILITY // WHERE TO WATCH</span>
            </div>
            <h2
              id="watch-providers-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1"
            >
              Where to Watch
            </h2>
          </div>

          {/* Region Switcher Pills */}
          <div className="flex items-center space-x-1.5 bg-[#527789] p-1 rounded-lg border border-[#6D8795] text-xs font-mono shadow-subtle self-start sm:self-auto">
            <div className="px-2 py-1 text-[11px] text-[#C4D2D9] flex items-center space-x-1">
              <Globe className="h-3 w-3" />
              <span>REGION:</span>
            </div>
            {SUPPORTED_REGIONS.map((r) => (
              <button
                key={r.code}
                onClick={() => setRegion(r.code)}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center space-x-1 ${
                  region === r.code
                    ? 'bg-white text-[#304957] font-bold shadow-subtle'
                    : 'text-[#E1E9ED] hover:text-white hover:bg-[#446879]'
                }`}
                aria-pressed={region === r.code}
                aria-label={`Select region ${r.label}`}
              >
                <span>{r.flag}</span>
                <span>{r.code}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Body: Loading, Error, Providers or Empty State */}
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-5 w-40 bg-white/20 rounded animate-pulse" />
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <MediaSkeleton key={i} aspectRatio="3/4" className="w-full h-16 rounded-xl" />
              ))}
            </div>
          </div>
        ) : isError ? (
          <ErrorCard
            title="Streaming Availability Unavailable"
            message={error instanceof Error ? error.message : 'Could not retrieve watch providers from TMDB.'}
            onRetry={() => refetch()}
          />
        ) : hasAnyProviders && providers ? (
          <div className="space-y-8">
            {/* Stream (Subscription / Flatrate) */}
            {hasFlatrate && renderProviderGrid(providers.flatrate, 'Stream')}

            {/* Rent */}
            {hasRent && renderProviderGrid(providers.rent, 'Rent')}

            {/* Buy */}
            {hasBuy && renderProviderGrid(providers.buy, 'Buy')}

            {/* JustWatch External Deep Link */}
            {providers.link && (
              <div className="pt-2">
                <a
                  href={providers.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#E1E9ED] text-[#304957] font-mono text-xs font-bold transition-all shadow-subtle cursor-pointer"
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
          <div className="p-8 rounded-2xl border border-dashed border-[#6D8795] bg-white/5 text-center space-y-3 max-w-2xl mx-auto shadow-subtle">
            <div className="inline-flex p-3 rounded-full bg-white/10 text-white">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="font-display text-base font-bold text-white">
              No Providers Registered in {currentRegionMeta.label}
            </h3>
            <p className="font-mono text-xs text-[#E1E9ED] leading-relaxed">
              No streaming, rental, or purchase options are currently registered in TMDB's registry for <strong className="text-white">{title}</strong> in {currentRegionMeta.label} ({region}). Availability is refreshed dynamically.
            </p>
            {providers?.link && (
              <div className="pt-2">
                <a
                  href={providers.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs font-mono text-white underline hover:text-[#C4D2D9]"
                >
                  <span>Check JustWatch directory for future updates</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        )}

        {/* Required TMDB & JustWatch Attribution Banner */}
        <div className="p-4 rounded-xl bg-white border border-[#DEDFDC] flex items-start space-x-3 text-xs text-[#686868] font-mono shadow-subtle">
          <Info className="h-4 w-4 text-[#304957] shrink-0 mt-0.5" />
          <div className="space-y-0.5 leading-relaxed">
            <span className="font-bold text-[#202020]">JUSTWATCH & TMDB DATA ATTRIBUTION</span>
            <p>
              Streaming availability data is provided courtesy of JustWatch via The Movie Database (TMDB) API. CineVault does not host, stream, or sell digital media content directly. Provider catalogs and regional rights are subject to change by respective licensing entities.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
