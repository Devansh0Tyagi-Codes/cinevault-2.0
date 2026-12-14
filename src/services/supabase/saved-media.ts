import { SavedMediaInput, SavedMediaRecord, VaultCollectionType } from '@/types/vault';
import { getSupabaseClient, SupabaseNotConfiguredError } from './client';

export const SAVED_MEDIA_SELECT_FIELDS = 'id, user_id, tmdb_id, media_type, created_at';

interface PostgrestLikeError {
  code?: string;
  message?: string;
}

function validateSavedInput(userId: string, item: SavedMediaInput): void {
  if (!userId || userId.trim().length === 0) {
    throw new Error('Authentication is required for saved collections.');
  }
  if (!Number.isInteger(item.tmdbId) || item.tmdbId <= 0) {
    throw new Error('A valid positive TMDB identifier is required.');
  }
  if (item.mediaType !== 'movie' && item.mediaType !== 'tv') {
    throw new Error('Media type must be either movie or tv.');
  }
}

function formatCollectionError(
  table: VaultCollectionType,
  error: PostgrestLikeError | null,
  fallback: string
): Error {
  if (!error) return new Error(fallback);

  if (error.code === '42P01' || error.code === 'PGRST205') {
    return new Error(
      `The "${table}" table is not available in Supabase yet. Apply migration 20261214000001_create_watchlist_and_favorites.sql to enable saved collections.`
    );
  }

  if (error.code === '42501') {
    return new Error(
      `Permission denied for "${table}". Sign in again and confirm M6 Row Level Security policies are active.`
    );
  }

  return new Error(error.message?.trim() || fallback);
}

/**
 * Fetches all saved rows owned by `userId` from the given collection table (`watchlist` or `favorites`).
 */
export async function fetchSavedMediaItems(
  table: VaultCollectionType,
  userId: string
): Promise<SavedMediaRecord[]> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  if (!userId || userId.trim().length === 0) {
    return [];
  }

  const { data, error } = await client
    .from(table)
    .select(SAVED_MEDIA_SELECT_FIELDS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw formatCollectionError(table, error, `Unable to load your ${table}.`);
  }

  return (data as SavedMediaRecord[] | null) ?? [];
}

/**
 * Inserts a `(user_id, tmdb_id, media_type)` row into `watchlist` or `favorites`.
 * Handles PostgreSQL unique-constraint collisions (`23505`) idempotently without duplicates.
 */
export async function addSavedMediaItem(
  table: VaultCollectionType,
  userId: string,
  item: SavedMediaInput
): Promise<SavedMediaRecord> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  validateSavedInput(userId, item);

  const { data, error } = await client
    .from(table)
    .insert({
      user_id: userId,
      tmdb_id: item.tmdbId,
      media_type: item.mediaType,
    })
    .select(SAVED_MEDIA_SELECT_FIELDS)
    .single();

  if (error) {
    // Graceful duplicate-key recovery (unique constraint on user_id, tmdb_id, media_type)
    if (error.code === '23505') {
      const { data: existing, error: fetchError } = await client
        .from(table)
        .select(SAVED_MEDIA_SELECT_FIELDS)
        .eq('user_id', userId)
        .eq('tmdb_id', item.tmdbId)
        .eq('media_type', item.mediaType)
        .maybeSingle();

      if (fetchError) {
        throw formatCollectionError(table, fetchError, `Unable to verify existing ${table} item.`);
      }
      if (existing) {
        return existing as SavedMediaRecord;
      }
    }

    throw formatCollectionError(table, error, `Unable to save title to your ${table}.`);
  }

  if (!data) {
    throw new Error(`Unable to save title to your ${table}.`);
  }

  return data as SavedMediaRecord;
}

/**
 * Deletes the authenticated user's matching item from `watchlist` or `favorites`.
 */
export async function removeSavedMediaItem(
  table: VaultCollectionType,
  userId: string,
  item: SavedMediaInput
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  validateSavedInput(userId, item);

  const { error } = await client
    .from(table)
    .delete()
    .eq('user_id', userId)
    .eq('tmdb_id', item.tmdbId)
    .eq('media_type', item.mediaType);

  if (error) {
    throw formatCollectionError(table, error, `Unable to remove title from your ${table}.`);
  }
}
