import { SavedMediaInput, SavedMediaRecord } from '@/types/vault';
import {
  addSavedMediaItem,
  fetchSavedMediaItems,
  removeSavedMediaItem,
} from './saved-media';

export async function fetchFavorites(userId: string): Promise<SavedMediaRecord[]> {
  return fetchSavedMediaItems('favorites', userId);
}

export async function addToFavorites(
  userId: string,
  item: SavedMediaInput
): Promise<SavedMediaRecord> {
  return addSavedMediaItem('favorites', userId, item);
}

export async function removeFromFavorites(
  userId: string,
  item: SavedMediaInput
): Promise<void> {
  return removeSavedMediaItem('favorites', userId, item);
}
