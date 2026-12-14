import { MediaType } from '@/types/media';

export type VaultCollectionType = 'watchlist' | 'favorites';

export interface SavedMediaRecord {
  id: string;
  user_id: string;
  tmdb_id: number;
  media_type: MediaType;
  created_at: string;
}

export interface SavedMediaInput {
  tmdbId: number;
  mediaType: MediaType;
}
