import { useCallback, useContext, useMemo } from 'react';
import {
  QueryClient,
  QueryClientContext,
  useMutation,
  useQueries,
  useQuery,
} from '@tanstack/react-query';
import { fetchDetailedMediaItem } from '@/hooks/useMediaDetails';
import { hasSupabaseConfig } from '@/services/supabase/client';
import {
  addToFavorites,
  fetchFavorites,
  removeFromFavorites,
} from '@/services/supabase/favorites';
import {
  addToWatchlist,
  fetchWatchlist,
  removeFromWatchlist,
} from '@/services/supabase/watchlist';
import { hasTMDBKey } from '@/services/tmdb/client';
import { useAuthStore } from '@/stores/auth-store';
import { DetailedMediaItem } from '@/types/details';
import { MediaType } from '@/types/media';
import {
  SavedMediaInput,
  SavedMediaRecord,
  VaultCollectionType,
} from '@/types/vault';

const EMPTY_RECORDS: SavedMediaRecord[] = [];

const fallbackVaultQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export function useSafeQueryClient(): QueryClient {
  return useContext(QueryClientContext) ?? fallbackVaultQueryClient;
}

export const vaultQueryKeys = {
  all: ['supabase', 'vault'] as const,
  collection: (type: VaultCollectionType, userId: string | undefined) =>
    ['supabase', 'vault', type, userId ?? 'guest'] as const,
  watchlist: (userId: string | undefined) =>
    vaultQueryKeys.collection('watchlist', userId),
  favorites: (userId: string | undefined) =>
    vaultQueryKeys.collection('favorites', userId),
};

function matchesMedia(
  record: Pick<SavedMediaRecord, 'tmdb_id' | 'media_type'>,
  tmdbId: number,
  mediaType: MediaType
): boolean {
  return record.tmdb_id === tmdbId && record.media_type === mediaType;
}

function getCollectionHandlers(type: VaultCollectionType) {
  if (type === 'watchlist') {
    return {
      fetchAll: fetchWatchlist,
      addItem: addToWatchlist,
      removeItem: removeFromWatchlist,
    };
  }
  return {
    fetchAll: fetchFavorites,
    addItem: addToFavorites,
    removeItem: removeFromFavorites,
  };
}

function useSavedCollection(collectionType: VaultCollectionType) {
  const queryClient = useSafeQueryClient();
  const user = useAuthStore((state) => state.user);
  const isConfigured = hasSupabaseConfig();
  const userId = user?.id;
  const queryKey = vaultQueryKeys.collection(collectionType, userId);
  const handlers = getCollectionHandlers(collectionType);

  const query = useQuery<SavedMediaRecord[], Error>(
    {
      queryKey,
      queryFn: () => handlers.fetchAll(userId as string),
      enabled: Boolean(userId && isConfigured),
      staleTime: 1000 * 60 * 2,
      gcTime: 1000 * 60 * 30,
      retry: 1,
    },
    queryClient
  );

  const items = userId && isConfigured ? query.data ?? EMPTY_RECORDS : EMPTY_RECORDS;

  const itemKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const entry of items) {
      keys.add(`${entry.media_type}:${entry.tmdb_id}`);
    }
    return keys;
  }, [items]);

  const hasItem = useCallback(
    (tmdbId: number, mediaType: MediaType) => itemKeys.has(`${mediaType}:${tmdbId}`),
    [itemKeys]
  );

  return {
    items,
    hasItem,
    isLoading: Boolean(userId && isConfigured) && query.isLoading,
    isFetching: Boolean(userId && isConfigured) && query.isFetching,
    isError: Boolean(userId && isConfigured) && query.isError,
    error: Boolean(userId && isConfigured) ? query.error : null,
    refetch: () => query.refetch(),
  };
}

export function useWatchlist() {
  return useSavedCollection('watchlist');
}

export function useFavorites() {
  return useSavedCollection('favorites');
}

export interface ToggleCollectionResult {
  action: 'added' | 'removed' | 'duplicate_skipped';
  item?: SavedMediaRecord;
}

function useSavedCollectionMutations(collectionType: VaultCollectionType) {
  const queryClient = useSafeQueryClient();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;
  const queryKey = vaultQueryKeys.collection(collectionType, userId);
  const handlers = getCollectionHandlers(collectionType);

  const addMutation = useMutation<SavedMediaRecord, Error, SavedMediaInput>(
    {
      mutationFn: async (input) => {
        if (!userId) {
          throw new Error('Please sign in to save titles to your account.');
        }

        const existing = queryClient
          .getQueryData<SavedMediaRecord[]>(queryKey)
          ?.find((entry) => matchesMedia(entry, input.tmdbId, input.mediaType));

        if (existing) {
          return existing;
        }

        return handlers.addItem(userId, input);
      },
      onSuccess: async (savedRecord) => {
        queryClient.setQueryData<SavedMediaRecord[]>(queryKey, (prev = []) => {
          const filtered = prev.filter(
            (entry) =>
              !matchesMedia(entry, savedRecord.tmdb_id, savedRecord.media_type)
          );
          return [savedRecord, ...filtered];
        });
        await queryClient.invalidateQueries({ queryKey });
      },
    },
    queryClient
  );

  const removeMutation = useMutation<void, Error, SavedMediaInput>(
    {
      mutationFn: async (input) => {
        if (!userId) {
          throw new Error('Please sign in to modify saved titles.');
        }
        return handlers.removeItem(userId, input);
      },
      onSuccess: async (_, variables) => {
        queryClient.setQueryData<SavedMediaRecord[]>(queryKey, (prev = []) =>
          prev.filter(
            (entry) => !matchesMedia(entry, variables.tmdbId, variables.mediaType)
          )
        );
        await queryClient.invalidateQueries({ queryKey });
      },
    },
    queryClient
  );

  const toggleMutation = useMutation<ToggleCollectionResult, Error, SavedMediaInput>(
    {
      mutationFn: async (input) => {
        if (!userId) {
          throw new Error('Please sign in to save titles to your account.');
        }

        const cached = queryClient.getQueryData<SavedMediaRecord[]>(queryKey) ?? [];
        const existing = cached.find((entry) =>
          matchesMedia(entry, input.tmdbId, input.mediaType)
        );

        if (existing) {
          await handlers.removeItem(userId, input);
          return { action: 'removed' };
        }

        const created = await handlers.addItem(userId, input);
        return { action: 'added', item: created };
      },
      onSuccess: async (result, variables) => {
        if (result.action === 'removed') {
          queryClient.setQueryData<SavedMediaRecord[]>(queryKey, (prev = []) =>
            prev.filter(
              (entry) => !matchesMedia(entry, variables.tmdbId, variables.mediaType)
            )
          );
        } else if (result.item) {
          const saved = result.item;
          queryClient.setQueryData<SavedMediaRecord[]>(queryKey, (prev = []) => {
            const filtered = prev.filter(
              (entry) => !matchesMedia(entry, saved.tmdb_id, saved.media_type)
            );
            return [saved, ...filtered];
          });
        }
        await queryClient.invalidateQueries({ queryKey });
      },
    },
    queryClient
  );

  return {
    addItem: (input: SavedMediaInput) => addMutation.mutateAsync(input),
    removeItem: (input: SavedMediaInput) => removeMutation.mutateAsync(input),
    toggleItem: (input: SavedMediaInput) => toggleMutation.mutateAsync(input),
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
    isToggling: toggleMutation.isPending,
  };
}

export function useWatchlistMutations() {
  return useSavedCollectionMutations('watchlist');
}

export function useFavoriteMutations() {
  return useSavedCollectionMutations('favorites');
}

/**
 * Convenience hook synchronizing Watchlist and Favorites state for a single TMDB title
 * across discovery cards, hero spotlights, and detail views.
 */
export function useMediaVaultStatus(tmdbId: number, mediaType: MediaType) {
  const user = useAuthStore((state) => state.user);
  const { hasItem: isInWatchlistList } = useWatchlist();
  const { hasItem: isInFavoritesList } = useFavorites();
  const watchlistMut = useWatchlistMutations();
  const favoriteMut = useFavoriteMutations();

  const isInWatchlist = Boolean(user && isInWatchlistList(tmdbId, mediaType));
  const isFavorite = Boolean(user && isInFavoritesList(tmdbId, mediaType));

  const toggleWatchlist = useCallback(async () => {
    return watchlistMut.toggleItem({ tmdbId, mediaType });
  }, [mediaType, tmdbId, watchlistMut]);

  const toggleFavorite = useCallback(async () => {
    return favoriteMut.toggleItem({ tmdbId, mediaType });
  }, [mediaType, tmdbId, favoriteMut]);

  return {
    isAuthenticated: Boolean(user),
    isInWatchlist,
    isFavorite,
    isUpdatingWatchlist:
      watchlistMut.isToggling || watchlistMut.isAdding || watchlistMut.isRemoving,
    isUpdatingFavorite:
      favoriteMut.isToggling || favoriteMut.isAdding || favoriteMut.isRemoving,
    toggleWatchlist,
    toggleFavorite,
  };
}

export interface HydratedSavedMediaItem {
  record: SavedMediaRecord;
  details: DetailedMediaItem | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Hydrates TMDB poster, title, year, and rating for minimal Supabase `(tmdb_id, media_type)` rows
 * by reusing the existing React Query detail cache (`['tmdb', mediaType, id, 'details', isMock]`).
 */
export function useSavedMediaDetails(
  records: SavedMediaRecord[]
): HydratedSavedMediaItem[] {
  const queryClient = useSafeQueryClient();
  const isMock = !hasTMDBKey();

  const queries = useQueries(
    {
      queries: records.map((record) => ({
        queryKey: ['tmdb', record.media_type, record.tmdb_id, 'details', isMock],
        queryFn: () =>
          fetchDetailedMediaItem(record.tmdb_id, record.media_type, isMock),
        staleTime: 1000 * 60 * 15,
        retry: 1,
      })),
    },
    queryClient
  );

  return useMemo(
    () =>
      records.map((record, index) => {
        const result = queries[index];
        return {
          record,
          details: result?.data?.details ?? null,
          isLoading: Boolean(result?.isLoading),
          isError: Boolean(result?.isError),
          error: (result?.error as Error | null) ?? null,
          refetch: () => {
            if (result?.refetch) {
              void result.refetch();
            }
          },
        };
      }),
    [queries, records]
  );
}
