import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchMulti } from '@/services/tmdb/api';
import { TMDBAuthError } from '@/services/tmdb/client';
import { mapMultiSearchToDomain } from '@/services/tmdb/mappers';
import { useGenres } from '@/hooks/useTMDB';
import { NormalizedMediaItem } from '@/types/media';

export const MIN_SEARCH_QUERY_LENGTH = 2;
export const SEARCH_DEBOUNCE_MS = 350;
const EMPTY_RESULTS: NormalizedMediaItem[] = [];

/**
 * Debounces a search string by `delayMs`, resetting immediately when below
 * `MIN_SEARCH_QUERY_LENGTH` so clearing the input leaves no stale results behind.
 */
export function useDebouncedSearchTerm(
  value: string,
  delayMs: number = SEARCH_DEBOUNCE_MS
): string {
  const [debounced, setDebounced] = useState<string>(() =>
    value.trim().length >= MIN_SEARCH_QUERY_LENGTH ? value.trim() : ''
  );

  useEffect(() => {
    const trimmed = value.trim();

    if (trimmed.length < MIN_SEARCH_QUERY_LENGTH) {
      setDebounced('');
      return;
    }

    const timer = setTimeout(() => {
      setDebounced(trimmed);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export interface UseMultiSearchResult {
  results: NormalizedMediaItem[];
  debouncedQuery: string;
  isQueryActive: boolean;
  isDebouncing: boolean;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Live TMDB multi-search hook (movies and TV shows) backed by React Query.
 * Never fabricates fake or hardcoded search results; errors propagate cleanly.
 */
export function useMultiSearch(
  rawQuery: string,
  debounceMs: number = SEARCH_DEBOUNCE_MS
): UseMultiSearchResult {
  const rawTrimmed = rawQuery.trim();
  const debouncedQuery = useDebouncedSearchTerm(rawQuery, debounceMs);
  const { data: genreMap } = useGenres();

  const isQueryActive = rawTrimmed.length >= MIN_SEARCH_QUERY_LENGTH;
  const isDebouncing = isQueryActive && rawTrimmed !== debouncedQuery;
  const isEnabled = isQueryActive && debouncedQuery.length >= MIN_SEARCH_QUERY_LENGTH;

  const query = useQuery<NormalizedMediaItem[], Error>({
    queryKey: ['tmdb', 'search', 'multi', debouncedQuery],
    queryFn: async ({ signal }) => {
      const response = await searchMulti(debouncedQuery, 1, signal);
      return mapMultiSearchToDomain(response.results, genreMap);
    },
    enabled: isEnabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 30,
    retry: (failureCount, err) => {
      if (err instanceof TMDBAuthError) return false;
      return failureCount < 1;
    },
  });

  const isFetchingResults =
    isEnabled && (query.isLoading || (query.isFetching && !query.data));

  return {
    results: isEnabled ? query.data ?? EMPTY_RESULTS : EMPTY_RESULTS,
    debouncedQuery,
    isQueryActive,
    isDebouncing,
    isLoading: isFetchingResults,
    isError: isEnabled && !isFetchingResults && query.isError,
    error: isEnabled && !isFetchingResults ? query.error : null,
    refetch: () => {
      void query.refetch();
    },
  };
}
