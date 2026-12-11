import { describe, it, expect } from 'vitest';
import {
  formatRuntime,
  formatCurrency,
  extractMovieCertification,
  extractTVCertification,
  mapMovieDetailsToDomain,
  mapTVDetailsToDomain,
  mapCreditsToDomain,
  mapVideosToDomain,
  selectPrimaryTrailer,
  mapWatchProvidersToDomain,
} from '@/services/tmdb/mappers';
import {
  TMDBRawMovieDetails,
  TMDBRawTVDetails,
  TMDBRawCreditsResponse,
  TMDBRawVideosResponse,
  TMDBRawWatchProvidersResponse,
  TMDBRawReleaseDatesResponse,
  TMDBRawContentRatingsResponse,
} from '@/types/tmdb';

describe('Milestone 3 — Details Mappers & Utility Suite', () => {
  describe('Runtime and Currency Formatters', () => {
    it('formats movie runtime minutes into human readable hours and minutes', () => {
      expect(formatRuntime(166)).toBe('2h 46m');
      expect(formatRuntime(120)).toBe('2h');
      expect(formatRuntime(45)).toBe('45m');
      expect(formatRuntime(0)).toBe('N/A');
      expect(formatRuntime(null)).toBe('N/A');
      expect(formatRuntime(undefined)).toBe('N/A');
    });

    it('formats monetary figures into readable editorial notations', () => {
      expect(formatCurrency(190000000)).toBe('$190.0M');
      expect(formatCurrency(2800000000)).toBe('$2.8B');
      expect(formatCurrency(500000)).toBe('$500K');
      expect(formatCurrency(0)).toBe('Not Disclosed');
      expect(formatCurrency(null)).toBe('Not Disclosed');
    });
  });

  describe('Certification Extraction (India Regional Priority & Non-Deceptive Fallback)', () => {
    it('extracts Indian movie certification when available in release dates', () => {
      const mockDates: TMDBRawReleaseDatesResponse = {
        id: 693134,
        results: [
          {
            iso_3166_1: 'US',
            release_dates: [{ certification: 'PG-13', type: 3, release_date: '2024-03-01' }],
          },
          {
            iso_3166_1: 'IN',
            release_dates: [{ certification: 'UA', type: 3, release_date: '2024-03-01' }],
          },
        ],
      };

      const cert = extractMovieCertification(mockDates, 'IN');
      expect(cert).toBe('UA');
    });

    it('explicitly labels US fallback certification when Indian certification is missing', () => {
      const mockDates: TMDBRawReleaseDatesResponse = {
        id: 693134,
        results: [
          {
            iso_3166_1: 'US',
            release_dates: [{ certification: 'PG-13', type: 3, release_date: '2024-03-01' }],
          },
          {
            iso_3166_1: 'IN',
            release_dates: [{ certification: '', type: 3, release_date: '2024-03-01' }],
          },
        ],
      };

      // With US fallback allowed: explicitly labeled as US, never masquerading as Indian
      const certWithFallback = extractMovieCertification(mockDates, 'IN', true);
      expect(certWithFallback).toBe('PG-13 (US)');

      // When strict Indian certification is requested with no fallback: returns undefined
      const certStrict = extractMovieCertification(mockDates, 'IN', false);
      expect(certStrict).toBeUndefined();
    });

    it('returns undefined when both Indian and US certifications are unavailable', () => {
      const mockDates: TMDBRawReleaseDatesResponse = {
        id: 999999,
        results: [
          { iso_3166_1: 'FR', release_dates: [{ certification: 'Tous publics', type: 3, release_date: '2024-03-01' }] },
        ],
      };

      expect(extractMovieCertification(mockDates, 'IN', true)).toBeUndefined();
    });

    it('extracts Indian TV content rating when available', () => {
      const mockRatings: TMDBRawContentRatingsResponse = {
        id: 126308,
        results: [
          { iso_3166_1: 'US', rating: 'TV-MA' },
          { iso_3166_1: 'IN', rating: '16+' },
        ],
      };

      const rating = extractTVCertification(mockRatings, 'IN');
      expect(rating).toBe('16+');
    });

    it('explicitly labels US TV rating when Indian rating is missing', () => {
      const mockRatings: TMDBRawContentRatingsResponse = {
        id: 126308,
        results: [
          { iso_3166_1: 'US', rating: 'TV-MA' },
        ],
      };

      // With US fallback: explicitly labeled
      expect(extractTVCertification(mockRatings, 'IN', true)).toBe('TV-MA (US)');

      // Without fallback: undefined
      expect(extractTVCertification(mockRatings, 'IN', false)).toBeUndefined();
    });
  });

  describe('Movie Details Mapping', () => {
    it('maps raw movie details with formatted runtime, budget, revenue and poster URL', () => {
      const rawMovie: TMDBRawMovieDetails = {
        id: 693134,
        title: 'Dune: Part Two',
        original_title: 'Dune: Part Two',
        tagline: 'Long live the fighters.',
        overview: 'Paul Atreides unites with Chani and the Fremen.',
        poster_path: '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
        backdrop_path: '/uhUO7vQQKvCTfQWubOt5MAKokbL.jpg',
        release_date: '2024-03-01',
        runtime: 166,
        budget: 190000000,
        revenue: 711844358,
        status: 'Released',
        genres: [
          { id: 878, name: 'Science Fiction' },
          { id: 12, name: 'Adventure' },
        ],
        vote_average: 8.52,
        vote_count: 14200,
        popularity: 180.5,
      };

      const mapped = mapMovieDetailsToDomain(rawMovie, 'UA');

      expect(mapped.id).toBe('movie-693134');
      expect(mapped.rawId).toBe(693134);
      expect(mapped.mediaType).toBe('movie');
      expect(mapped.title).toBe('Dune: Part Two');
      expect(mapped.originalTitle).toBeUndefined(); // Same as title
      expect(mapped.tagline).toBe('Long live the fighters.');
      expect(mapped.runtimeFormatted).toBe('2h 46m');
      expect(mapped.budgetFormatted).toBe('$190.0M');
      expect(mapped.certification).toBe('UA');
      expect(mapped.posterUrl).toContain('1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg');
      expect(mapped.backdropUrl).toContain('uhUO7vQQKvCTfQWubOt5MAKokbL.jpg');
    });
  });

  describe('TV Details Mapping', () => {
    it('maps raw TV series details with seasons, episodes, and creator info', () => {
      const rawTV: TMDBRawTVDetails = {
        id: 126308,
        name: 'Shōgun',
        original_name: 'Shōgun',
        tagline: 'Destiny is a beast with two heads.',
        overview: 'When a mysterious European ship is found marooned.',
        poster_path: '/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg',
        backdrop_path: '/bwSmgmd90hCWwqOKQYTEraeOZhJ.jpg',
        first_air_date: '2024-02-27',
        number_of_seasons: 1,
        number_of_episodes: 10,
        episode_run_time: [60],
        status: 'Ended',
        genres: [{ id: 18, name: 'Drama' }],
        vote_average: 8.8,
        vote_count: 6800,
        popularity: 99.1,
        created_by: [{ id: 1, credit_id: 'c1', name: 'Rachel Kondo', profile_path: null }],
        networks: [{ id: 88, name: 'FX', logo_path: '/fx.png', origin_country: 'US' }],
      };

      const mapped = mapTVDetailsToDomain(rawTV, '16+');

      expect(mapped.id).toBe('tv-126308');
      expect(mapped.mediaType).toBe('tv');
      expect(mapped.title).toBe('Shōgun');
      expect(mapped.numberOfSeasons).toBe(1);
      expect(mapped.numberOfEpisodes).toBe(10);
      expect(mapped.episodeRuntimeFormatted).toBe('1h');
      expect(mapped.creators).toEqual(['Rachel Kondo']);
      expect(mapped.networks?.[0].name).toBe('FX');
    });
  });

  describe('Credits & Cast Mapping', () => {
    it('maps and sorts cast by order and separates key crew members', () => {
      const mockCredits: TMDBRawCreditsResponse = {
        id: 693134,
        cast: [
          { id: 2, name: 'Zendaya', character: 'Chani', profile_path: '/z.jpg', order: 1 },
          { id: 1, name: 'Timothée Chalamet', character: 'Paul Atreides', profile_path: '/tc.jpg', order: 0 },
        ],
        crew: [
          { id: 10, name: 'Denis Villeneuve', job: 'Director', department: 'Directing', profile_path: '/dv.jpg' },
          { id: 11, name: 'Greig Fraser', job: 'Director of Photography', department: 'Camera', profile_path: '/gf.jpg' },
          { id: 12, name: 'Jon Spaihts', job: 'Screenplay', department: 'Writing', profile_path: null },
        ],
      };

      const { cast, crew } = mapCreditsToDomain(mockCredits);

      expect(cast[0].name).toBe('Timothée Chalamet'); // Order 0 first
      expect(cast[1].name).toBe('Zendaya');          // Order 1 second
      expect(crew.directors).toEqual(['Denis Villeneuve']);
      expect(crew.cinematographers).toEqual(['Greig Fraser']);
      expect(crew.writers).toEqual(['Jon Spaihts']);
    });
  });

  describe('Video Trailers & Selection Logic', () => {
    it('prioritizes official YouTube trailers over teasers and unofficial clips', () => {
      const mockVideos: TMDBRawVideosResponse = {
        id: 693134,
        results: [
          { id: 'v1', iso_639_1: 'en', iso_3166_1: 'US', name: 'Teaser 1', key: 'key_teaser', site: 'YouTube', size: 1080, type: 'Teaser', official: true, published_at: '2023-05-01' },
          { id: 'v2', iso_639_1: 'en', iso_3166_1: 'US', name: 'Official Trailer 3', key: 'key_official_trailer', site: 'YouTube', size: 1080, type: 'Trailer', official: true, published_at: '2023-12-15' },
          { id: 'v3', iso_639_1: 'en', iso_3166_1: 'US', name: 'Fan Trailer', key: 'key_fan', site: 'YouTube', size: 1080, type: 'Trailer', official: false, published_at: '2023-06-01' },
        ],
      };

      const domainVideos = mapVideosToDomain(mockVideos);
      const primary = selectPrimaryTrailer(domainVideos);

      expect(domainVideos.length).toBe(3);
      expect(primary).not.toBeNull();
      expect(primary?.key).toBe('key_official_trailer');
      expect(primary?.isOfficial).toBe(true);
    });

    it('rejects non-YouTube videos from domain trailer lists', () => {
      const mockVideos: TMDBRawVideosResponse = {
        id: 693134,
        results: [
          { id: 'v1', iso_639_1: 'en', iso_3166_1: 'US', name: 'Vimeo Featurette', key: 'vimeo123', site: 'Vimeo', size: 1080, type: 'Trailer', official: true, published_at: '2023-05-01' },
        ],
      };

      const domainVideos = mapVideosToDomain(mockVideos);
      expect(domainVideos.length).toBe(0);
      expect(selectPrimaryTrailer(domainVideos)).toBeNull();
    });

    it('falls back to a non-official YouTube trailer when no official trailer exists', () => {
      const mockVideos: TMDBRawVideosResponse = {
        id: 77777,
        results: [
          { id: 'v1', iso_639_1: 'en', iso_3166_1: 'US', name: 'Featurette', key: 'feat1', site: 'YouTube', size: 1080, type: 'Featurette', official: true, published_at: '2023-05-01' },
          { id: 'v2', iso_639_1: 'en', iso_3166_1: 'US', name: 'Theatrical Trailer', key: 'fallback_trailer', site: 'YouTube', size: 1080, type: 'Trailer', official: false, published_at: '2023-06-01' },
        ],
      };

      const domainVideos = mapVideosToDomain(mockVideos);
      const primary = selectPrimaryTrailer(domainVideos);
      expect(primary).not.toBeNull();
      expect(primary?.key).toBe('fallback_trailer');
      expect(primary?.type).toBe('Trailer');
    });
  });

  describe('Watch Providers Mapping', () => {
    it('extracts and sorts providers for the requested Indian region', () => {
      const mockProviders: TMDBRawWatchProvidersResponse = {
        id: 693134,
        results: {
          IN: {
            link: 'https://www.themoviedb.org/movie/693134-dune-part-two/watch?locale=IN',
            flatrate: [
              { provider_id: 8, provider_name: 'Netflix', logo_path: '/netflix.jpg', display_priority: 0 },
            ],
            rent: [
              { provider_id: 2, provider_name: 'Apple TV', logo_path: '/apple.jpg', display_priority: 2 },
              { provider_id: 3, provider_name: 'Google Play', logo_path: '/google.jpg', display_priority: 1 },
            ],
            buy: [
              { provider_id: 2, provider_name: 'Apple TV', logo_path: '/apple.jpg', display_priority: 1 },
            ],
          },
        },
      };

      const mapped = mapWatchProvidersToDomain(mockProviders, 'IN');

      expect(mapped.region).toBe('IN');
      expect(mapped.flatrate.length).toBe(1);
      expect(mapped.flatrate[0].name).toBe('Netflix');
      expect(mapped.rent[0].name).toBe('Google Play'); // Priority 1 before 2
      expect(mapped.rent[1].name).toBe('Apple TV');
    });

    it('returns empty lists gracefully when region has no providers listed', () => {
      const mockProviders: TMDBRawWatchProvidersResponse = {
        id: 999999,
        results: {},
      };

      const mapped = mapWatchProvidersToDomain(mockProviders, 'IN');
      expect(mapped.region).toBe('IN');
      expect(mapped.flatrate).toEqual([]);
      expect(mapped.rent).toEqual([]);
      expect(mapped.buy).toEqual([]);
    });
  });

  describe('Edge-Case & Malformed Payload Resilience', () => {
    it('handles TV certification with non-deceptive US fallback when IN is absent', () => {
      const mockRatings: TMDBRawContentRatingsResponse = {
        id: 126308,
        results: [
          { iso_3166_1: 'US', rating: 'TV-MA' },
          { iso_3166_1: 'GB', rating: '15' },
        ],
      };

      const certWithFallback = extractTVCertification(mockRatings, 'IN', true);
      expect(certWithFallback).toBe('TV-MA (US)');

      const certStrict = extractTVCertification(mockRatings, 'IN', false);
      expect(certStrict).toBeUndefined();
    });

    it('maps malformed raw movie payload with null fields gracefully', () => {
      const malformedMovie: TMDBRawMovieDetails = {
        id: 11111,
        title: 'Minimal Indepedent Film',
        overview: '',
        poster_path: null,
        backdrop_path: null,
        release_date: '',
        vote_average: 0,
        vote_count: 0,
        status: 'In Production',
        genres: [],
        runtime: null,
        budget: 0,
        revenue: 0,
        popularity: 0,
      };

      const domain = mapMovieDetailsToDomain(malformedMovie);
      expect(domain.id).toBe('movie-11111');
      expect(domain.title).toBe('Minimal Indepedent Film');
      expect(domain.overview).toBe('Archival synopsis has not yet been recorded in the registry.');
      expect(domain.year).toBe('N/A');
      expect(domain.runtimeFormatted).toBe('N/A');
      expect(domain.budgetFormatted).toBe('Not Disclosed');
      expect(domain.revenueFormatted).toBe('Not Disclosed');
      expect(domain.tmdbVotes).toBe('0');
      expect(domain.genres).toEqual([]);
    });

    it('maps malformed raw TV payload with missing creators and episodes gracefully', () => {
      const malformedTV: TMDBRawTVDetails = {
        id: 22222,
        name: 'Experimental Mini Series',
        overview: '',
        poster_path: null,
        backdrop_path: null,
        first_air_date: '',
        vote_average: 0,
        vote_count: 0,
        status: 'Planned',
        genres: [],
        number_of_seasons: 0,
        number_of_episodes: 0,
        created_by: [],
        networks: [],
        popularity: 0,
      };

      const domain = mapTVDetailsToDomain(malformedTV);
      expect(domain.id).toBe('tv-22222');
      expect(domain.title).toBe('Experimental Mini Series');
      expect(domain.overview).toBe('Series synopsis has not yet been recorded in the registry.');
      expect(domain.year).toBe('N/A');
      expect(domain.numberOfSeasons).toBe(1);
      expect(domain.numberOfEpisodes).toBe(0);
      expect(domain.creators).toEqual([]);
    });

    it('does not select teasers or featurettes when no trailers exist, returning null', () => {
      const videos: TMDBRawVideosResponse = {
        id: 33333,
        results: [
          {
            id: 'v1',
            iso_639_1: 'en',
            iso_3166_1: 'US',
            name: 'Behind the Scenes Featurette',
            key: 'bts123',
            site: 'YouTube',
            size: 1080,
            type: 'Featurette',
            official: true,
            published_at: '2023-01-01',
          },
          {
            id: 'v2',
            iso_639_1: 'en',
            iso_3166_1: 'US',
            name: 'Official Teaser Announcement',
            key: 'teaser123',
            site: 'YouTube',
            size: 1080,
            type: 'Teaser',
            official: true,
            published_at: '2023-02-01',
          },
        ],
      };

      const domainVideos = mapVideosToDomain(videos);
      const primary = selectPrimaryTrailer(domainVideos);
      expect(primary).toBeNull();
    });
  });
});
