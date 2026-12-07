import { MediaType } from './media';

export interface DetailedMediaItem {
  id: string; // e.g. "movie-693134" or "tv-126308"
  rawId: number;
  mediaType: MediaType;
  title: string;
  originalTitle?: string;
  tagline?: string;
  overview: string;
  releaseDate: string;
  year: string;
  posterUrl: string;
  backdropUrl: string;
  tmdbRating: number;
  tmdbVotes: string;
  genres: { id: number; name: string }[];
  status: string;
  certification?: string;
  // Movie specific
  runtimeMinutes?: number;
  runtimeFormatted?: string;
  budgetFormatted?: string;
  revenueFormatted?: string;
  // TV specific
  numberOfSeasons?: number;
  numberOfEpisodes?: number;
  episodeRuntimeFormatted?: string;
  creators?: string[];
  networks?: { id: number; name: string; logoUrl?: string }[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profileUrl: string;
  order: number;
}

export interface CrewLeadership {
  directors: string[];
  writers: string[];
  cinematographers: string[];
  creators: string[];
}

export interface VideoTrailer {
  id: string;
  name: string;
  key: string; // YouTube video ID
  site: string; // 'YouTube'
  type: string; // 'Trailer' | 'Teaser' | 'Clip' | etc.
  isOfficial: boolean;
  publishedAt: string;
}

export interface WatchProvider {
  id: number;
  name: string;
  logoUrl: string;
  displayPriority: number;
}

export interface RegionalWatchProviders {
  region: string;
  link?: string;
  flatrate: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
}
