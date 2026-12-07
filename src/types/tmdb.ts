export interface TMDBRawMovie {
  id: number;
  title: string;
  original_title?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  adult?: boolean;
  original_language?: string;
}

export interface TMDBRawTVShow {
  id: number;
  name: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  origin_country?: string[];
  original_language?: string;
}

export interface TMDBPaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBGenreResponse {
  genres: TMDBGenre[];
}

export interface TMDBErrorResponse {
  status_code?: number;
  status_message?: string;
  success?: boolean;
}

// ---------------------------------------------------------------------------
// Milestone 3: Details, Credits, Videos, Watch Providers & Certifications
// ---------------------------------------------------------------------------

export interface TMDBRawMovieDetails {
  id: number;
  title: string;
  original_title?: string;
  tagline?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  runtime?: number | null;
  budget?: number;
  revenue?: number;
  status?: string;
  genres?: TMDBGenre[];
  vote_average: number;
  vote_count: number;
  popularity: number;
  original_language?: string;
  production_companies?: { id: number; name: string; logo_path: string | null; origin_country: string }[];
  production_countries?: { iso_3166_1: string; name: string }[];
  spoken_languages?: { english_name: string; iso_639_1: string; name: string }[];
}

export interface TMDBRawTVDetails {
  id: number;
  name: string;
  original_name?: string;
  tagline?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
  last_air_date?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  status?: string;
  genres?: TMDBGenre[];
  vote_average: number;
  vote_count: number;
  popularity: number;
  original_language?: string;
  created_by?: { id: number; credit_id: string; name: string; profile_path: string | null }[];
  networks?: { id: number; name: string; logo_path: string | null; origin_country: string }[];
  production_companies?: { id: number; name: string; logo_path: string | null; origin_country: string }[];
}

export interface TMDBRawCastMember {
  id: number;
  name: string;
  original_name?: string;
  character: string;
  profile_path: string | null;
  order: number;
  known_for_department?: string;
}

export interface TMDBRawCrewMember {
  id: number;
  name: string;
  original_name?: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TMDBRawCreditsResponse {
  id: number;
  cast: TMDBRawCastMember[];
  crew: TMDBRawCrewMember[];
}

export interface TMDBRawVideo {
  id: string;
  iso_639_1: string;
  iso_3166_1: string;
  name: string;
  key: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
}

export interface TMDBRawVideosResponse {
  id: number;
  results: TMDBRawVideo[];
}

export interface TMDBRawProviderItem {
  logo_path: string;
  provider_id: number;
  provider_name: string;
  display_priority: number;
}

export interface TMDBRawProviderRegion {
  link?: string;
  flatrate?: TMDBRawProviderItem[];
  rent?: TMDBRawProviderItem[];
  buy?: TMDBRawProviderItem[];
  free?: TMDBRawProviderItem[];
  ads?: TMDBRawProviderItem[];
}

export interface TMDBRawWatchProvidersResponse {
  id: number;
  results: Record<string, TMDBRawProviderRegion>;
}

export interface TMDBRawReleaseDateItem {
  certification: string;
  type: number;
  release_date: string;
}

export interface TMDBRawReleaseDatesResponse {
  id: number;
  results: {
    iso_3166_1: string;
    release_dates: TMDBRawReleaseDateItem[];
  }[];
}

export interface TMDBRawContentRatingItem {
  iso_3166_1: string;
  rating: string;
}

export interface TMDBRawContentRatingsResponse {
  id: number;
  results: TMDBRawContentRatingItem[];
}

// ---------------------------------------------------------------------------
// Milestone 4: Global Multi-Search (/search/multi)
// ---------------------------------------------------------------------------

export interface TMDBRawMultiSearchItem {
  id: number;
  media_type: 'movie' | 'tv' | 'person' | string;
  title?: string;
  original_title?: string;
  name?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  profile_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  adult?: boolean;
  original_language?: string;
}
