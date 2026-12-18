import { MediaType } from '@/types/media';
import {
  CreateReviewInput,
  MediaReview,
  RawReviewRow,
  ReviewAggregateStats,
  ReviewerProfileRow,
  ReviewRatingBucket,
  ReviewRatingFilter,
  ReviewSortOption,
  ReviewValidationResult,
  UpdateReviewInput,
} from '@/types/review';
import { getSupabaseClient, SupabaseNotConfiguredError } from './client';

export const REVIEW_TITLE_MAX_LENGTH = 120;
export const REVIEW_BODY_MIN_LENGTH = 10;
export const REVIEW_BODY_MAX_LENGTH = 2000;

export const REVIEW_SELECT_FIELDS =
  'id, user_id, tmdb_id, media_type, rating, title, body, contains_spoilers, created_at, updated_at';

interface PostgrestLikeError {
  code?: string;
  message?: string;
}

function validateMediaTarget(tmdbId: number, mediaType: MediaType): void {
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    throw new Error('A valid positive TMDB identifier is required.');
  }
  if (mediaType !== 'movie' && mediaType !== 'tv') {
    throw new Error('Media type must be either movie or tv.');
  }
}

export function validateReviewInput(
  input: Pick<UpdateReviewInput, 'rating' | 'title' | 'body'>
): ReviewValidationResult {
  const errors: ReviewValidationResult['errors'] = {};

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 10) {
    errors.rating = 'Select a rating between 1 and 10.';
  }

  const trimmedTitle = typeof input.title === 'string' ? input.title.trim() : '';
  if (trimmedTitle.length > REVIEW_TITLE_MAX_LENGTH) {
    errors.title = `Headline must be ${REVIEW_TITLE_MAX_LENGTH} characters or fewer.`;
  }

  const trimmedBody = typeof input.body === 'string' ? input.body.trim() : '';
  if (trimmedBody.length < REVIEW_BODY_MIN_LENGTH) {
    errors.body = `Review must be at least ${REVIEW_BODY_MIN_LENGTH} characters.`;
  } else if (trimmedBody.length > REVIEW_BODY_MAX_LENGTH) {
    errors.body = `Review must be ${REVIEW_BODY_MAX_LENGTH} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function matchesReviewFilter(
  rating: number,
  filter: ReviewRatingFilter
): boolean {
  if (filter === 'positive') return rating >= 7;
  if (filter === 'mixed') return rating >= 4 && rating <= 6;
  if (filter === 'critical') return rating <= 3;
  return true;
}

export function computeReviewAggregate(
  reviews: Pick<MediaReview, 'rating'>[]
): ReviewAggregateStats {
  const totalCount = reviews.length;
  const counts = new Map<number, number>();
  for (let score = 1; score <= 10; score += 1) {
    counts.set(score, 0);
  }

  let sum = 0;
  let positiveCount = 0;
  let mixedCount = 0;
  let criticalCount = 0;

  for (const review of reviews) {
    sum += review.rating;
    counts.set(review.rating, (counts.get(review.rating) ?? 0) + 1);
    if (review.rating >= 7) positiveCount += 1;
    else if (review.rating >= 4) mixedCount += 1;
    else criticalCount += 1;
  }

  const distribution: ReviewRatingBucket[] = [];
  for (let score = 10; score >= 1; score -= 1) {
    const count = counts.get(score) ?? 0;
    distribution.push({
      score,
      count,
      percentage: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    });
  }

  return {
    averageRating:
      totalCount > 0 ? Math.round((sum / totalCount) * 10) / 10 : null,
    totalCount,
    positiveCount,
    mixedCount,
    criticalCount,
    distribution,
  };
}

export function sortAndFilterReviews(
  reviews: MediaReview[],
  sort: ReviewSortOption,
  filter: ReviewRatingFilter
): MediaReview[] {
  const filtered = reviews.filter((review) =>
    matchesReviewFilter(review.rating, filter)
  );

  return [...filtered].sort((a, b) => {
    if (sort === 'highest') {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.createdAt.localeCompare(a.createdAt);
    }
    if (sort === 'lowest') {
      if (a.rating !== b.rating) return a.rating - b.rating;
      return b.createdAt.localeCompare(a.createdAt);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

function formatReviewError(
  error: PostgrestLikeError | null,
  fallback: string
): Error {
  if (!error) return new Error(fallback);

  if (error.code === '42P01' || error.code === 'PGRST205') {
    return new Error(
      'The "reviews" table is not available in Supabase yet. Apply migration 20261214000002_create_reviews.sql to enable persistent community reviews.'
    );
  }

  if (error.code === '23505') {
    return new Error(
      'You have already published a review for this title. Edit or delete your existing review instead.'
    );
  }

  if (error.code === '42501') {
    return new Error(
      'Permission denied for community reviews. Please sign in and verify Row Level Security policies are active.'
    );
  }

  if (error.code === 'PGRST116') {
    return new Error(
      'Review not found or you do not have permission to modify it.'
    );
  }

  return new Error(error.message?.trim() || fallback);
}

function mapRawReview(
  row: RawReviewRow,
  authorMap: Map<string, ReviewerProfileRow>
): MediaReview {
  const author = authorMap.get(row.user_id);
  return {
    id: row.id,
    userId: row.user_id,
    tmdbId: row.tmdb_id,
    mediaType: row.media_type,
    rating: row.rating,
    title: row.title,
    body: row.body,
    containsSpoilers: Boolean(row.contains_spoilers),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    authorName: author?.display_name?.trim() || 'CineVault Member',
    authorAvatarUrl: author?.avatar_url ?? null,
  };
}

async function fetchReviewerProfileMap(
  userIds: string[]
): Promise<Map<string, ReviewerProfileRow>> {
  const authorMap = new Map<string, ReviewerProfileRow>();
  if (userIds.length === 0) return authorMap;

  const client = getSupabaseClient();
  if (!client || typeof client.rpc !== 'function') {
    return authorMap;
  }

  const uniqueIds = Array.from(new Set(userIds));
  const { data, error } = await client.rpc('get_reviewer_profiles', {
    p_user_ids: uniqueIds,
  });

  if (error || !Array.isArray(data)) {
    return authorMap;
  }

  for (const item of data as ReviewerProfileRow[]) {
    if (item && typeof item.id === 'string') {
      authorMap.set(item.id, item);
    }
  }

  return authorMap;
}

/**
 * Fetches all community reviews for a TMDB title and enriches reviewer display names safely.
 */
export async function fetchTitleReviews(
  tmdbId: number,
  mediaType: MediaType
): Promise<MediaReview[]> {
  validateMediaTarget(tmdbId, mediaType);

  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const { data, error } = await client
    .from('reviews')
    .select(REVIEW_SELECT_FIELDS)
    .eq('tmdb_id', tmdbId)
    .eq('media_type', mediaType)
    .order('created_at', { ascending: false });

  if (error) {
    throw formatReviewError(error, 'Unable to load community reviews.');
  }

  const rows = (data as RawReviewRow[] | null) ?? [];
  const authorMap = await fetchReviewerProfileMap(rows.map((r) => r.user_id));
  return rows.map((row) => mapRawReview(row, authorMap));
}

/**
 * Fetches recent public community reviews across movies and TV series for homepage preview.
 */
export async function fetchRecentCommunityReviews(
  limit = 4
): Promise<MediaReview[]> {
  const safeLimit = Math.max(1, Math.min(limit, 12));
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const { data, error } = await client
    .from('reviews')
    .select(REVIEW_SELECT_FIELDS)
    .order('created_at', { ascending: false })
    .limit(safeLimit);

  if (error) {
    throw formatReviewError(error, 'Unable to load recent community reviews.');
  }

  const rows = (data as RawReviewRow[] | null) ?? [];
  const authorMap = await fetchReviewerProfileMap(rows.map((r) => r.user_id));
  return rows.map((row) => mapRawReview(row, authorMap));
}

/**
 * Creates a single review & rating for the authenticated user on a TMDB title.
 */
export async function createReview(
  userId: string,
  input: CreateReviewInput
): Promise<MediaReview> {
  if (!userId || userId.trim().length === 0) {
    throw new Error('Authentication is required to publish a review.');
  }
  validateMediaTarget(input.tmdbId, input.mediaType);

  const validation = validateReviewInput(input);
  if (!validation.valid) {
    const firstMsg =
      validation.errors.rating ||
      validation.errors.title ||
      validation.errors.body ||
      'Invalid review fields.';
    throw new Error(firstMsg);
  }

  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const trimmedTitle = input.title?.trim() || null;
  const trimmedBody = input.body.trim();

  const { data, error } = await client
    .from('reviews')
    .insert({
      user_id: userId,
      tmdb_id: input.tmdbId,
      media_type: input.mediaType,
      rating: input.rating,
      title: trimmedTitle,
      body: trimmedBody,
      contains_spoilers: Boolean(input.containsSpoilers),
    })
    .select(REVIEW_SELECT_FIELDS)
    .single();

  if (error) {
    throw formatReviewError(error, 'Unable to publish your review.');
  }

  if (!data) {
    throw new Error('Unable to publish your review.');
  }

  const row = data as RawReviewRow;
  const authorMap = await fetchReviewerProfileMap([row.user_id]);
  return mapRawReview(row, authorMap);
}

/**
 * Updates an existing review owned by the authenticated user.
 */
export async function updateReview(
  userId: string,
  reviewId: string,
  input: UpdateReviewInput
): Promise<MediaReview> {
  if (!userId || userId.trim().length === 0) {
    throw new Error('Authentication is required to update a review.');
  }
  if (!reviewId || reviewId.trim().length === 0) {
    throw new Error('A valid review identifier is required.');
  }

  const validation = validateReviewInput(input);
  if (!validation.valid) {
    const firstMsg =
      validation.errors.rating ||
      validation.errors.title ||
      validation.errors.body ||
      'Invalid review fields.';
    throw new Error(firstMsg);
  }

  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const trimmedTitle = input.title?.trim() || null;
  const trimmedBody = input.body.trim();

  const { data, error } = await client
    .from('reviews')
    .update({
      rating: input.rating,
      title: trimmedTitle,
      body: trimmedBody,
      contains_spoilers: Boolean(input.containsSpoilers),
    })
    .eq('id', reviewId)
    .eq('user_id', userId)
    .select(REVIEW_SELECT_FIELDS)
    .single();

  if (error) {
    throw formatReviewError(error, 'Unable to update your review.');
  }

  if (!data) {
    throw new Error('Review not found or you do not have permission to edit it.');
  }

  const row = data as RawReviewRow;
  const authorMap = await fetchReviewerProfileMap([row.user_id]);
  return mapRawReview(row, authorMap);
}

/**
 * Deletes a review owned strictly by the authenticated user.
 */
export async function deleteReview(
  userId: string,
  reviewId: string
): Promise<void> {
  if (!userId || userId.trim().length === 0) {
    throw new Error('Authentication is required to delete a review.');
  }
  if (!reviewId || reviewId.trim().length === 0) {
    throw new Error('A valid review identifier is required.');
  }

  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const { error } = await client
    .from('reviews')
    .delete()
    .eq('id', reviewId)
    .eq('user_id', userId);

  if (error) {
    throw formatReviewError(error, 'Unable to delete your review.');
  }
}
