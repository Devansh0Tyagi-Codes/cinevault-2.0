import {
  TMDBRawMovie,
  TMDBRawTVShow,
  TMDBRawMovieDetails,
  TMDBRawTVDetails,
  TMDBRawCreditsResponse,
  TMDBRawVideosResponse,
  TMDBRawWatchProvidersResponse,
  TMDBRawReleaseDatesResponse,
  TMDBRawContentRatingsResponse,
  TMDBRawMultiSearchItem,
} from '@/types/tmdb';
import { NormalizedMediaItem } from '@/types/media';
import {
  DetailedMediaItem,
  CastMember,
  CrewLeadership,
  VideoTrailer,
  RegionalWatchProviders,
  WatchProvider,
} from '@/types/details';
import {
  getPosterUrl,
  getBackdropUrl,
  getProfileUrl,
  getProviderLogoUrl,
} from './images';

/**
 * Formats vote numbers into compact editorial notation (e.g., 14,230 -> "14.2K").
 */
export function formatVoteCount(count: number | undefined): string {
  if (!count || count <= 0) return '0';
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toLocaleString('en-US');
}

/**
 * Extracts a clean 4-digit release year from ISO dates (e.g., "2024-03-01" -> "2024").
 */
export function extractReleaseYear(dateStr?: string): string {
  if (!dateStr || typeof dateStr !== 'string') return 'N/A';
  const match = dateStr.match(/^\d{4}/);
  return match ? match[0] : 'N/A';
}

/**
 * Formats runtime minutes into readable editorial notation (e.g., 166 -> "2h 46m", 45 -> "45m").
 */
export function formatRuntime(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return 'N/A';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) {
    return `${hours}h ${mins}m`;
  }
  if (hours > 0) {
    return `${hours}h`;
  }
  return `${mins}m`;
}

/**
 * Formats currency values into compact notation (e.g., 190,000,000 -> "$190M").
 */
export function formatCurrency(amount?: number | null): string {
  if (!amount || amount <= 0) return 'Not Disclosed';
  if (amount >= 1000000000) {
    return `$${(amount / 1000000000).toFixed(1)}B`;
  }
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  }
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(0)}K`;
  }
  return `$${amount.toLocaleString('en-US')}`;
}

/**
 * Extracts regional certification from raw TMDB movie release dates.
 * Prioritizes the Indian ('IN') certification. If Indian certification is unavailable,
 * can either return undefined or an explicitly labeled fallback (e.g. "PG-13 (US)").
 * Never silently presents a US rating as an Indian certification.
 */
export function extractMovieCertification(
  releaseDates?: TMDBRawReleaseDatesResponse,
  targetRegion = 'IN',
  allowUSFallback = true
): string | undefined {
  if (!releaseDates || !releaseDates.results || releaseDates.results.length === 0) {
    return undefined;
  }

  // 1. Prioritize target region (e.g. 'IN')
  const target = releaseDates.results.find((r) => r.iso_3166_1 === targetRegion);
  if (target && target.release_dates) {
    const certItem = target.release_dates.find(
      (d) => d.certification && d.certification.trim().length > 0
    );
    if (certItem) return certItem.certification.trim();
  }

  // 2. Explicitly labeled US fallback if allowed and target was not US
  if (allowUSFallback && targetRegion !== 'US') {
    const us = releaseDates.results.find((r) => r.iso_3166_1 === 'US');
    if (us && us.release_dates) {
      const certItem = us.release_dates.find(
        (d) => d.certification && d.certification.trim().length > 0
      );
      if (certItem) {
        // Must be explicitly labeled as US rating to avoid silent substitution
        return `${certItem.certification.trim()} (US)`;
      }
    }
  }

  return undefined;
}

/**
 * Extracts regional certification from raw TMDB TV content ratings.
 * Prioritizes Indian ('IN') ratings. If Indian rating is unavailable,
 * can either return undefined or an explicitly labeled fallback (e.g. "TV-MA (US)").
 * Never silently presents a US rating as an Indian certification.
 */
export function extractTVCertification(
  contentRatings?: TMDBRawContentRatingsResponse,
  targetRegion = 'IN',
  allowUSFallback = true
): string | undefined {
  if (!contentRatings || !contentRatings.results || contentRatings.results.length === 0) {
    return undefined;
  }

  // 1. Prioritize target region (e.g. 'IN')
  const target = contentRatings.results.find((r) => r.iso_3166_1 === targetRegion);
  if (target && target.rating && target.rating.trim().length > 0) {
    return target.rating.trim();
  }

  // 2. Explicitly labeled US fallback if allowed and target was not US
  if (allowUSFallback && targetRegion !== 'US') {
    const us = contentRatings.results.find((r) => r.iso_3166_1 === 'US');
    if (us && us.rating && us.rating.trim().length > 0) {
      // Must be explicitly labeled as US rating to avoid silent substitution
      return `${us.rating.trim()} (US)`;
    }
  }

  return undefined;
}

/**
 * Maps a raw TMDB Movie record to the unified NormalizedMediaItem domain model.
 */
export function mapTMDBMovieToNormalized(
  movie: TMDBRawMovie,
  genreMap?: Map<number, string>
): NormalizedMediaItem {
  const title = movie.title || movie.original_title || 'Untitled Feature';
  const year = extractReleaseYear(movie.release_date);
  const genreIds = movie.genre_ids || [];
  const genreNames = genreIds
    .map((id) => (genreMap ? genreMap.get(id) : null))
    .filter((name): name is string => Boolean(name));

  return {
    id: `movie-${movie.id}`,
    rawId: movie.id,
    mediaType: 'movie',
    title,
    year,
    releaseDate: movie.release_date || 'Date Unannounced',
    synopsis:
      movie.overview && movie.overview.trim().length > 0
        ? movie.overview.trim()
        : 'Synopsis has not yet been recorded in the archival registry.',
    posterUrl: getPosterUrl(movie.poster_path, 'w500', title),
    backdropUrl: getBackdropUrl(movie.backdrop_path, 'w1280', title),
    tmdbRating: movie.vote_average ? Number(movie.vote_average.toFixed(1)) : 0,
    tmdbVotes: formatVoteCount(movie.vote_count),
    genreIds,
    genreNames,
    popularity: movie.popularity || 0,
  };
}

/**
 * Maps a raw TMDB TV Show record to the unified NormalizedMediaItem domain model.
 */
export function mapTMDBTVToNormalized(
  tv: TMDBRawTVShow,
  genreMap?: Map<number, string>
): NormalizedMediaItem {
  const title = tv.name || tv.original_name || 'Untitled Series';
  const year = extractReleaseYear(tv.first_air_date);
  const genreIds = tv.genre_ids || [];
  const genreNames = genreIds
    .map((id) => (genreMap ? genreMap.get(id) : null))
    .filter((name): name is string => Boolean(name));

  return {
    id: `tv-${tv.id}`,
    rawId: tv.id,
    mediaType: 'tv',
    title,
    year,
    releaseDate: tv.first_air_date || 'Air Date Unannounced',
    synopsis:
      tv.overview && tv.overview.trim().length > 0
        ? tv.overview.trim()
        : 'Series synopsis has not yet been recorded in the archival registry.',
    posterUrl: getPosterUrl(tv.poster_path, 'w500', title),
    backdropUrl: getBackdropUrl(tv.backdrop_path, 'w1280', title),
    tmdbRating: tv.vote_average ? Number(tv.vote_average.toFixed(1)) : 0,
    tmdbVotes: formatVoteCount(tv.vote_count),
    genreIds,
    genreNames,
    popularity: tv.popularity || 0,
  };
}

// ---------------------------------------------------------------------------
// Milestone 3 Domain Mappers
// ---------------------------------------------------------------------------

/**
 * Maps raw movie details to DetailedMediaItem.
 */
export function mapMovieDetailsToDomain(
  movie: TMDBRawMovieDetails,
  certification?: string
): DetailedMediaItem {
  const title = movie.title || movie.original_title || 'Untitled Feature';
  const originalTitle =
    movie.original_title && movie.original_title !== title ? movie.original_title : undefined;
  const year = extractReleaseYear(movie.release_date);

  return {
    id: `movie-${movie.id}`,
    rawId: movie.id,
    mediaType: 'movie',
    title,
    originalTitle,
    tagline: movie.tagline && movie.tagline.trim().length > 0 ? movie.tagline.trim() : undefined,
    overview:
      movie.overview && movie.overview.trim().length > 0
        ? movie.overview.trim()
        : 'Archival synopsis has not yet been recorded in the registry.',
    releaseDate: movie.release_date || 'Date Unannounced',
    year,
    posterUrl: getPosterUrl(movie.poster_path, 'w500', title),
    backdropUrl: getBackdropUrl(movie.backdrop_path, 'w1280', title),
    tmdbRating: movie.vote_average ? Number(movie.vote_average.toFixed(1)) : 0,
    tmdbVotes: formatVoteCount(movie.vote_count),
    genres: (movie.genres || []).map((g) => ({ id: g.id, name: g.name })),
    status: movie.status || 'Released',
    certification,
    runtimeMinutes: movie.runtime || undefined,
    runtimeFormatted: formatRuntime(movie.runtime),
    budgetFormatted: formatCurrency(movie.budget),
    revenueFormatted: formatCurrency(movie.revenue),
  };
}

/**
 * Maps raw TV series details to DetailedMediaItem.
 */
export function mapTVDetailsToDomain(
  tv: TMDBRawTVDetails,
  certification?: string
): DetailedMediaItem {
  const title = tv.name || tv.original_name || 'Untitled Series';
  const originalTitle =
    tv.original_name && tv.original_name !== title ? tv.original_name : undefined;
  const year = extractReleaseYear(tv.first_air_date);

  const primaryEpisodeRuntime =
    tv.episode_run_time && tv.episode_run_time.length > 0
      ? formatRuntime(tv.episode_run_time[0])
      : undefined;

  return {
    id: `tv-${tv.id}`,
    rawId: tv.id,
    mediaType: 'tv',
    title,
    originalTitle,
    tagline: tv.tagline && tv.tagline.trim().length > 0 ? tv.tagline.trim() : undefined,
    overview:
      tv.overview && tv.overview.trim().length > 0
        ? tv.overview.trim()
        : 'Series synopsis has not yet been recorded in the registry.',
    releaseDate: tv.first_air_date || 'Air Date Unannounced',
    year,
    posterUrl: getPosterUrl(tv.poster_path, 'w500', title),
    backdropUrl: getBackdropUrl(tv.backdrop_path, 'w1280', title),
    tmdbRating: tv.vote_average ? Number(tv.vote_average.toFixed(1)) : 0,
    tmdbVotes: formatVoteCount(tv.vote_count),
    genres: (tv.genres || []).map((g) => ({ id: g.id, name: g.name })),
    status: tv.status || 'Returning Series',
    certification,
    numberOfSeasons: tv.number_of_seasons || 1,
    numberOfEpisodes: tv.number_of_episodes || 0,
    episodeRuntimeFormatted: primaryEpisodeRuntime,
    creators: (tv.created_by || []).map((c) => c.name),
    networks: (tv.networks || []).map((n) => ({
      id: n.id,
      name: n.name,
      logoUrl: n.logo_path ? getProviderLogoUrl(n.logo_path) : undefined,
    })),
  };
}

/**
 * Maps raw cast and crew credits to domain models.
 */
export function mapCreditsToDomain(credits: TMDBRawCreditsResponse): {
  cast: CastMember[];
  crew: CrewLeadership;
} {
  const rawCast = credits.cast || [];
  const rawCrew = credits.crew || [];

  // Sort cast by billing order and take top 25
  const cast: CastMember[] = rawCast
    .slice()
    .sort((a, b) => a.order - b.order)
    .slice(0, 25)
    .map((c) => ({
      id: c.id,
      name: c.name || c.original_name || 'Cast Member',
      character: c.character || 'Undisclosed Role',
      profileUrl: getProfileUrl(c.profile_path, 'w185', c.name),
      order: c.order,
    }));

  const directors: string[] = [];
  const writers: string[] = [];
  const cinematographers: string[] = [];
  const creators: string[] = [];

  rawCrew.forEach((c) => {
    const job = c.job?.toLowerCase() || '';
    if (job === 'director') {
      if (!directors.includes(c.name)) directors.push(c.name);
    } else if (['writer', 'screenplay', 'author'].includes(job)) {
      if (!writers.includes(c.name)) writers.push(c.name);
    } else if (['director of photography', 'cinematography'].includes(job)) {
      if (!cinematographers.includes(c.name)) cinematographers.push(c.name);
    } else if (['creator', 'showrunner'].includes(job)) {
      if (!creators.includes(c.name)) creators.push(c.name);
    }
  });

  return {
    cast,
    crew: {
      directors,
      writers,
      cinematographers,
      creators,
    },
  };
}

/**
 * Maps raw video results to YouTube video domain models.
 */
export function mapVideosToDomain(videos: TMDBRawVideosResponse): VideoTrailer[] {
  const results = videos.results || [];
  return results
    .filter((v) => v.site === 'YouTube' && v.key && v.key.trim().length > 0)
    .map((v) => ({
      id: v.id,
      name: v.name || 'Official Video',
      key: v.key.trim(),
      site: 'YouTube',
      type: v.type || 'Trailer',
      isOfficial: Boolean(v.official),
      publishedAt: v.published_at || '',
    }));
}

/**
 * Selects the highest priority official trailer from a list of video items.
 * Prioritizes official YouTube trailers, then any YouTube trailers.
 * Strict trailer simplification: does not display teasers, featurettes, behind-the-scenes,
 * interviews, or miscellaneous clips. Returns null if no suitable trailer exists.
 */
export function selectPrimaryTrailer(videos: VideoTrailer[]): VideoTrailer | null {
  if (!videos || videos.length === 0) return null;

  const youtubeTrailers = videos.filter(
    (v) => v.site.toLowerCase() === 'youtube' && v.type.toLowerCase() === 'trailer'
  );

  if (youtubeTrailers.length === 0) return null;

  // 1. Official YouTube Trailer
  const officialTrailer = youtubeTrailers.find((v) => v.isOfficial);
  if (officialTrailer) return officialTrailer;

  // 2. Suitable YouTube Trailer fallback (never teasers, featurettes, BTS, interviews, or clips)
  return youtubeTrailers[0];
}

/**
 * Maps raw watch provider response to regional domain model.
 */
export function mapWatchProvidersToDomain(
  raw: TMDBRawWatchProvidersResponse,
  targetRegion = 'IN'
): RegionalWatchProviders {
  const regionData = raw.results ? raw.results[targetRegion] : undefined;

  if (!regionData) {
    return {
      region: targetRegion,
      link: undefined,
      flatrate: [],
      rent: [],
      buy: [],
    };
  }

  const mapItems = (items?: typeof regionData.flatrate): WatchProvider[] => {
    if (!items || items.length === 0) return [];
    return items
      .slice()
      .sort((a, b) => a.display_priority - b.display_priority)
      .map((p) => ({
        id: p.provider_id,
        name: p.provider_name,
        logoUrl: getProviderLogoUrl(p.logo_path, 'w92'),
        displayPriority: p.display_priority,
      }));
  };

  return {
    region: targetRegion,
    link: regionData.link,
    flatrate: mapItems(regionData.flatrate),
    rent: mapItems(regionData.rent),
    buy: mapItems(regionData.buy),
  };
}

// ---------------------------------------------------------------------------
// Milestone 4: Multi-Search Domain Mapper
// ---------------------------------------------------------------------------

/**
 * Normalizes mixed TMDB `/search/multi` results into movie & TV domain items.
 * Filters strictly to `movie` and `tv` items (excluding `person` entries) and
 * reuses existing movie/TV normalizers for consistent artwork & year fallbacks.
 */
export function mapMultiSearchToDomain(
  results: TMDBRawMultiSearchItem[] | undefined,
  genreMap?: Map<number, string>
): NormalizedMediaItem[] {
  if (!results || results.length === 0) return [];

  const normalized: NormalizedMediaItem[] = [];

  for (const item of results) {
    if (!item || !item.id || item.id <= 0) continue;

    if (item.media_type === 'movie') {
      const rawMovie: TMDBRawMovie = {
        id: item.id,
        title: item.title || item.original_title || 'Untitled Feature',
        original_title: item.original_title,
        overview: item.overview || '',
        poster_path: item.poster_path ?? null,
        backdrop_path: item.backdrop_path ?? null,
        release_date: item.release_date,
        vote_average: item.vote_average ?? 0,
        vote_count: item.vote_count ?? 0,
        popularity: item.popularity ?? 0,
        genre_ids: item.genre_ids,
        adult: item.adult,
        original_language: item.original_language,
      };
      normalized.push(mapTMDBMovieToNormalized(rawMovie, genreMap));
    } else if (item.media_type === 'tv') {
      const rawTV: TMDBRawTVShow = {
        id: item.id,
        name: item.name || item.original_name || 'Untitled Series',
        original_name: item.original_name,
        overview: item.overview || '',
        poster_path: item.poster_path ?? null,
        backdrop_path: item.backdrop_path ?? null,
        first_air_date: item.first_air_date,
        vote_average: item.vote_average ?? 0,
        vote_count: item.vote_count ?? 0,
        popularity: item.popularity ?? 0,
        genre_ids: item.genre_ids,
        original_language: item.original_language,
      };
      normalized.push(mapTMDBTVToNormalized(rawTV, genreMap));
    }
  }

  return normalized;
}
