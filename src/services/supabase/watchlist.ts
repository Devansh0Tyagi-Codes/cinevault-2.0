import { SavedMediaInput, SavedMediaRecord } from '@/types/vault';
import {
  addSavedMediaItem,
  fetchSavedMediaItems,
  removeSavedMediaItem,
} from './saved-media';

export async function fetchWatchlist(userId: string): Promise<SavedMediaRecord[]> {
  return fetchSavedMediaItems('watchlist', userId);
}

export async function addToWatchlist(
  userId: string,
  item: SavedMediaInput
): Promise<SavedMediaRecord> {
  return addSavedMediaItem('watchlist', userId, item);
}

export async function removeFromWatchlist(
  userId: string,
  item: SavedMediaInput
): Promise<void> {
  return removeSavedMediaItem('watchlist', userId, item);
}
