import { MediaType } from './media';

export type ReviewSortOption = 'newest' | 'highest' | 'lowest';

export type ReviewRatingFilter = 'all' | 'positive' | 'mixed' | 'critical';

export interface RawReviewRow {
  id: string;
  user_id: string;
  tmdb_id: number;
  media_type: MediaType;
  rating: number;
  title: string | null;
  body: string;
  contains_spoilers: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReviewerProfileRow {
  id: string;
  display_name: string;
  avatar_url: string | null;
}

export interface MediaReview {
  id: string;
  userId: string;
  tmdbId: number;
  mediaType: MediaType;
  rating: number;
  title: string | null;
  body: string;
  containsSpoilers: boolean;
  createdAt: string;
  updatedAt: string;
  authorName: string;
  authorAvatarUrl: string | null;
}

export interface ReviewRatingBucket {
  score: number;
  count: number;
  percentage: number;
}

export interface ReviewAggregateStats {
  averageRating: number | null;
  totalCount: number;
  positiveCount: number;
  mixedCount: number;
  criticalCount: number;
  distribution: ReviewRatingBucket[];
}

export interface CreateReviewInput {
  tmdbId: number;
  mediaType: MediaType;
  rating: number;
  title?: string | null;
  body: string;
  containsSpoilers: boolean;
}

export interface UpdateReviewInput {
  rating: number;
  title?: string | null;
  body: string;
  containsSpoilers: boolean;
}

export interface ReviewValidationResult {
  valid: boolean;
  errors: {
    rating?: string;
    title?: string;
    body?: string;
  };
}
