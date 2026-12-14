import { useQuery } from '@tanstack/react-query';
import {
  getMovieDetails,
  getTVDetails,
  getMovieCredits,
  getTVCredits,
  getMovieVideos,
  getTVVideos,
  getMovieWatchProviders,
  getTVWatchProviders,
  getMovieReleaseDates,
  getTVContentRatings,
} from '@/services/tmdb/api';
import { hasTMDBKey } from '@/services/tmdb/client';
import {
  mapMovieDetailsToDomain,
  mapTVDetailsToDomain,
  mapCreditsToDomain,
  mapVideosToDomain,
  selectPrimaryTrailer,
  mapWatchProvidersToDomain,
  extractMovieCertification,
  extractTVCertification,
} from '@/services/tmdb/mappers';
import {
  DetailedMediaItem,
  CastMember,
  CrewLeadership,
  VideoTrailer,
  RegionalWatchProviders,
} from '@/types/details';
import { MediaType } from '@/types/media';

/**
 * Mock detail items for offline demonstration mode.
 */
function getMockDetailItem(id: number, mediaType: MediaType): DetailedMediaItem {
  if (mediaType === 'tv' || id === 126308) {
    return {
      id: 'tv-126308',
      rawId: 126308,
      mediaType: 'tv',
      title: 'Shōgun',
      originalTitle: '将軍',
      tagline: 'Destiny is a beast with two heads.',
      overview:
        'When a mysterious European ship is found marooned in a nearby fishing village, Lord Yoshii Toranaga discovers secrets that could tip the scales of power and devastate his formidable enemies.',
      releaseDate: '2024-02-27',
      year: '2024',
      posterUrl: 'https://image.tmdb.org/t/p/w500/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/bwSmgmd90hCWwqOKQYTEraeOZhJ.jpg',
      tmdbRating: 8.8,
      tmdbVotes: '6.8K',
      genres: [
        { id: 18, name: 'Drama' },
        { id: 10768, name: 'War & Politics' },
      ],
      status: 'Ended',
      certification: '16+ (IN)',
      numberOfSeasons: 1,
      numberOfEpisodes: 10,
      episodeRuntimeFormatted: '1h',
      creators: ['Rachel Kondo', 'Justin Marks'],
      networks: [{ id: 88, name: 'FX' }],
    };
  }

  return {
    id: `movie-${id || 693134}`,
    rawId: id || 693134,
    mediaType: 'movie',
    title: 'Dune: Part Two',
    tagline: 'Long live the fighters.',
    overview:
      'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future only he can foresee.',
    releaseDate: '2024-03-01',
    year: '2024',
    posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w1280/uhUO7vQQKvCTfQWubOt5MAKokbL.jpg',
    tmdbRating: 8.5,
    tmdbVotes: '14.2K',
    genres: [
      { id: 878, name: 'Science Fiction' },
      { id: 12, name: 'Adventure' },
      { id: 18, name: 'Drama' },
    ],
    status: 'Released',
    certification: 'UA (IN)',
    runtimeMinutes: 166,
    runtimeFormatted: '2h 46m',
    budgetFormatted: '$190.0M',
    revenueFormatted: '$711.8M',
  };
}

function getMockCredits(): { cast: CastMember[]; crew: CrewLeadership } {
  return {
    cast: [
      { id: 1, name: 'Timothée Chalamet', character: 'Paul Atreides', profileUrl: 'https://image.tmdb.org/t/p/w185/BE2sdjpgsa2rNTFa66f7upkaOP.jpg', order: 0 },
      { id: 2, name: 'Zendaya', character: 'Chani', profileUrl: 'https://image.tmdb.org/t/p/w185/r2JIGpI5nU1O8323mFkY9m74H6x.jpg', order: 1 },
      { id: 3, name: 'Rebecca Ferguson', character: 'Lady Jessica', profileUrl: 'https://image.tmdb.org/t/p/w185/lJloTOheuQSirSLXNA3JHsrMNfH.jpg', order: 2 },
      { id: 4, name: 'Javier Bardem', character: 'Stilgar', profileUrl: 'https://image.tmdb.org/t/p/w185/gTsmBvhJ604wB6jXk6sVwY08zL1.jpg', order: 3 },
      { id: 5, name: 'Austin Butler', character: 'Feyd-Rautha Harkonnen', profileUrl: 'https://image.tmdb.org/t/p/w185/2q0e8vN19s7bK84Xk3X0c7w4d3C.jpg', order: 4 },
    ],
    crew: {
      directors: ['Denis Villeneuve'],
      writers: ['Denis Villeneuve', 'Jon Spaihts'],
      cinematographers: ['Greig Fraser'],
      creators: [],
    },
  };
}

function getMockVideos(): { videos: VideoTrailer[]; primaryTrailer: VideoTrailer | null } {
  const primaryTrailer: VideoTrailer = {
    id: 'vid-dune-1',
    name: 'Official Trailer 3',
    key: 'U2Qp5pL3ovA',
    site: 'YouTube',
    type: 'Trailer',
    isOfficial: true,
    publishedAt: '2023-12-15T14:00:00Z',
  };

  return {
    videos: [primaryTrailer],
    primaryTrailer,
  };
}

function getMockWatchProviders(region = 'IN'): RegionalWatchProviders {
  return {
    region,
    link: 'https://www.themoviedb.org/movie/693134-dune-part-two/watch?locale=IN',
    flatrate: [
      { id: 8, name: 'Netflix', logoUrl: 'https://image.tmdb.org/t/p/w92/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg', displayPriority: 0 },
      { id: 119, name: 'Prime Video', logoUrl: 'https://image.tmdb.org/t/p/w92/pvsGbtAkw9v0QqvCkm2I95J6y8Y.jpg', displayPriority: 1 },
    ],
    rent: [
      { id: 2, name: 'Apple TV', logoUrl: 'https://image.tmdb.org/t/p/w92/peURlLlr8jggOwK53fJ5wdQl05y.jpg', displayPriority: 1 },
      { id: 3, name: 'Google Play', logoUrl: 'https://image.tmdb.org/t/p/w92/tbEdFQDwx5LEVr8WpSeXQSIirVq.jpg', displayPriority: 2 },
      { id: 192, name: 'YouTube', logoUrl: 'https://image.tmdb.org/t/p/w92/oIkQkAh8F03ay99Z2VoJ1RIDKnV.jpg', displayPriority: 3 },
    ],
    buy: [
      { id: 2, name: 'Apple TV', logoUrl: 'https://image.tmdb.org/t/p/w92/peURlLlr8jggOwK53fJ5wdQl05y.jpg', displayPriority: 1 },
    ],
  };
}

/**
 * Shared fetcher for movie or TV detail records (used by detail routes & saved vault hydration).
 */
export async function fetchDetailedMediaItem(
  numericId: number,
  mediaType: MediaType = 'movie',
  isMock: boolean = !hasTMDBKey()
): Promise<{ details: DetailedMediaItem; isMockMode: boolean }> {
  if (!numericId || isNaN(numericId) || numericId <= 0) {
    throw new Error('Valid numeric TMDB identifier is required.');
  }

  if (isMock) {
    return {
      details: getMockDetailItem(numericId, mediaType),
      isMockMode: true,
    };
  }

  if (mediaType === 'tv') {
    const [rawDetails, contentRatings] = await Promise.all([
      getTVDetails(numericId),
      getTVContentRatings(numericId).catch(() => ({ id: numericId, results: [] })),
    ]);
    const cert = extractTVCertification(contentRatings, 'IN', true);
    return {
      details: mapTVDetailsToDomain(rawDetails, cert),
      isMockMode: false,
    };
  }

  const [rawDetails, releaseDates] = await Promise.all([
    getMovieDetails(numericId),
    getMovieReleaseDates(numericId).catch(() => ({ id: numericId, results: [] })),
  ]);
  const cert = extractMovieCertification(releaseDates, 'IN', true);
  return {
    details: mapMovieDetailsToDomain(rawDetails, cert),
    isMockMode: false,
  };
}

/**
 * Hook to retrieve comprehensive media details (movie or TV).
 */
export function useMediaDetails(id: number | string | undefined, mediaType: MediaType = 'movie') {
  const isMock = !hasTMDBKey();
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
  const isValidId = Boolean(numericId && !isNaN(numericId) && numericId > 0);

  return useQuery({
    queryKey: ['tmdb', mediaType, numericId, 'details', isMock],
    queryFn: () => fetchDetailedMediaItem(numericId as number, mediaType, isMock),
    enabled: isValidId,
    staleTime: 1000 * 60 * 15, // 15 minutes
  });
}

/**
 * Hook to retrieve media cast and crew leadership.
 */
export function useMediaCredits(id: number | string | undefined, mediaType: MediaType = 'movie') {
  const isMock = !hasTMDBKey();
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
  const isValidId = Boolean(numericId && !isNaN(numericId) && numericId > 0);

  return useQuery({
    queryKey: ['tmdb', mediaType, numericId, 'credits', isMock],
    queryFn: async (): Promise<{ cast: CastMember[]; crew: CrewLeadership; isMockMode: boolean }> => {
      if (!isValidId) {
        return { cast: [], crew: { directors: [], writers: [], cinematographers: [], creators: [] }, isMockMode: false };
      }

      if (isMock) {
        return {
          ...getMockCredits(),
          isMockMode: true,
        };
      }

      const rawCredits =
        mediaType === 'tv'
          ? await getTVCredits(numericId as number)
          : await getMovieCredits(numericId as number);

      const domainCredits = mapCreditsToDomain(rawCredits);
      return {
        ...domainCredits,
        isMockMode: false,
      };
    },
    enabled: isValidId,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });
}

/**
 * Hook to retrieve YouTube video trailers and select the primary official trailer.
 */
export function useMediaVideos(id: number | string | undefined, mediaType: MediaType = 'movie') {
  const isMock = !hasTMDBKey();
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
  const isValidId = Boolean(numericId && !isNaN(numericId) && numericId > 0);

  return useQuery({
    queryKey: ['tmdb', mediaType, numericId, 'videos', isMock],
    queryFn: async (): Promise<{ videos: VideoTrailer[]; primaryTrailer: VideoTrailer | null; isMockMode: boolean }> => {
      if (!isValidId) {
        return { videos: [], primaryTrailer: null, isMockMode: false };
      }

      if (isMock) {
        return {
          ...getMockVideos(),
          isMockMode: true,
        };
      }

      const rawVideos =
        mediaType === 'tv'
          ? await getTVVideos(numericId as number)
          : await getMovieVideos(numericId as number);

      const domainVideos = mapVideosToDomain(rawVideos);
      const primaryTrailer = selectPrimaryTrailer(domainVideos);

      return {
        videos: domainVideos,
        primaryTrailer,
        isMockMode: false,
      };
    },
    enabled: isValidId,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });
}

/**
 * Hook to retrieve streaming and digital rental/purchase providers for a target country (default: 'IN').
 */
export function useWatchProviders(
  id: number | string | undefined,
  mediaType: MediaType = 'movie',
  region = 'IN'
) {
  const isMock = !hasTMDBKey();
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
  const isValidId = Boolean(numericId && !isNaN(numericId) && numericId > 0);

  return useQuery({
    queryKey: ['tmdb', mediaType, numericId, 'watch_providers', region, isMock],
    queryFn: async (): Promise<{ providers: RegionalWatchProviders; isMockMode: boolean }> => {
      if (!isValidId) {
        return {
          providers: { region, flatrate: [], rent: [], buy: [] },
          isMockMode: false,
        };
      }

      if (isMock) {
        return {
          providers: getMockWatchProviders(region),
          isMockMode: true,
        };
      }

      const rawProviders =
        mediaType === 'tv'
          ? await getTVWatchProviders(numericId as number)
          : await getMovieWatchProviders(numericId as number);

      const providers = mapWatchProvidersToDomain(rawProviders, region);
      return {
        providers,
        isMockMode: false,
      };
    },
    enabled: isValidId,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}
