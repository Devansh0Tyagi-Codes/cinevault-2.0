import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import CommandPalette from '@/components/search/CommandPalette';
import Navbar from '@/components/layout/Navbar';
import { useUIStore } from '@/stores/ui-store';
import * as tmdbApi from '@/services/tmdb/api';
import { mapMultiSearchToDomain } from '@/services/tmdb/mappers';
import { TMDBRawMultiSearchItem } from '@/types/tmdb';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 1000 * 60 * 5,
      },
    },
  });
}

function LocationSpy() {
  const location = useLocation();
  return <div data-testid="location-path">{location.pathname}</div>;
}

const mockRawMultiResults: TMDBRawMultiSearchItem[] = [
  {
    id: 693134,
    media_type: 'movie',
    title: 'Dune: Part Two',
    original_title: 'Dune: Part Two',
    overview: 'Paul Atreides unites with Chani and the Fremen.',
    poster_path: '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdrop_path: '/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
    release_date: '2024-02-27',
    vote_average: 8.3,
    vote_count: 5200,
    popularity: 920.5,
    genre_ids: [878, 12],
  },
  {
    id: 1399,
    media_type: 'tv',
    name: 'Shogun',
    original_name: 'Shōgun',
    overview: 'Set in Japan in the year 1600, Lord Yoshii Toranaga fights for survival.',
    poster_path: null,
    backdrop_path: null,
    first_air_date: '2024-02-27',
    vote_average: 8.6,
    vote_count: 2100,
    popularity: 410.2,
    genre_ids: [18],
  },
  {
    id: 999999,
    media_type: 'person',
    name: 'Denis Villeneuve',
    profile_path: '/profile.jpg',
  },
];

function renderPaletteWithRouter(
  initialEntries: string[] = ['/'],
  queryClient: QueryClient = createTestQueryClient(),
  extraContent?: React.ReactNode
) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <Navbar />
        <CommandPalette />
        {extraContent}
        <Routes>
          <Route path="/" element={<LocationSpy />} />
          <Route path="/movie/:id" element={<LocationSpy />} />
          <Route path="/tv/:id" element={<LocationSpy />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const createSearchMultiSpy = () => vi.spyOn(tmdbApi, 'searchMulti');

describe('Milestone 4 — Global Omni-Search & Command Palette', () => {
  let searchMultiSpy: ReturnType<typeof createSearchMultiSpy>;

  beforeEach(() => {
    useUIStore.setState({
      isCommandPaletteOpen: false,
      isMobileMenuOpen: false,
      activeTrailerId: null,
      preferredRegion: 'IN',
    });

    vi.spyOn(tmdbApi, 'getMovieGenres').mockResolvedValue([
      { id: 878, name: 'Science Fiction' },
      { id: 12, name: 'Adventure' },
    ]);
    vi.spyOn(tmdbApi, 'getTVGenres').mockResolvedValue([{ id: 18, name: 'Drama' }]);

    searchMultiSpy = vi.spyOn(tmdbApi, 'searchMulti').mockResolvedValue({
      page: 1,
      total_pages: 1,
      total_results: 3,
      results: mockRawMultiResults,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('normalizes mixed movie/TV TMDB multi-search results, excludes persons, and handles missing posters/dates', () => {
    const genreMap = new Map<number, string>([
      [878, 'Science Fiction'],
      [18, 'Drama'],
    ]);

    const normalized = mapMultiSearchToDomain(
      [
        ...mockRawMultiResults,
        {
          id: 4242,
          media_type: 'tv',
          name: 'Undated Series',
          poster_path: null,
          first_air_date: '',
        },
      ],
      genreMap
    );

    expect(normalized).toHaveLength(3);
    expect(normalized.map((item) => item.mediaType)).toEqual(['movie', 'tv', 'tv']);

    const [movieItem, tvItem, undatedTvItem] = normalized;
    expect(movieItem.title).toBe('Dune: Part Two');
    expect(movieItem.rawId).toBe(693134);
    expect(movieItem.year).toBe('2024');
    expect(movieItem.posterUrl).toContain('image.tmdb.org/t/p/');
    expect(movieItem.genreNames).toContain('Science Fiction');

    expect(tvItem.title).toBe('Shogun');
    expect(tvItem.mediaType).toBe('tv');
    expect(tvItem.posterUrl).toContain('data:image/svg+xml');
    expect(tvItem.genreNames).toContain('Drama');

    expect(undatedTvItem.year).toBe('N/A');
  });

  it('opens and closes CommandPalette via Ctrl+K, Cmd+K, Escape, and backdrop click', () => {
    renderPaletteWithRouter();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Open with Ctrl+K (Windows/Linux)
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /Search movies and TV shows/i })).toHaveFocus();

    // Close with Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Open with Cmd+K (macOS)
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Close by clicking backdrop overlay
    fireEvent.click(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not hijack Ctrl+K or steal focus when typing inside another input field', () => {
    renderPaletteWithRouter(
      ['/'],
      createTestQueryClient(),
      <input aria-label="External Form Input" />
    );

    const externalInput = screen.getByLabelText('External Form Input');
    externalInput.focus();
    expect(externalInput).toHaveFocus();

    fireEvent.keyDown(externalInput, { key: 'k', ctrlKey: true });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(externalInput).toHaveFocus();
  });

  it('skips API requests for empty or 1-char queries and debounces 350ms before querying TMDB', async () => {
    vi.useFakeTimers();
    useUIStore.setState({ isCommandPaletteOpen: true });
    renderPaletteWithRouter();

    const input = screen.getByRole('combobox', { name: /Search movies and TV shows/i });

    // 1-character query should not call TMDB even after debounce window passes
    fireEvent.change(input, { target: { value: 'd' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(searchMultiSpy).not.toHaveBeenCalled();
    expect(screen.getByText(/Enter at least 2 characters/i)).toBeInTheDocument();

    // Multi-character query waits for 350ms debounce without flashing empty state
    fireEvent.change(input, { target: { value: 'du' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(searchMultiSpy).not.toHaveBeenCalled();
    expect(screen.queryByText(/No Matching Titles Found/i)).not.toBeInTheDocument();
    expect(screen.getByText(/SEARCHING TMDB CATALOG/i)).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(searchMultiSpy).toHaveBeenCalledTimes(1);
    expect(searchMultiSpy).toHaveBeenCalledWith('du', 1, expect.any(AbortSignal));
  });

  it('renders live Movie and TV Show results with metadata, fallback posters, and React Query cache reuse', async () => {
    const queryClient = createTestQueryClient();
    useUIStore.setState({ isCommandPaletteOpen: true });
    renderPaletteWithRouter(['/'], queryClient);

    const input = screen.getByRole('combobox', { name: /Search movies and TV shows/i });
    fireEvent.change(input, { target: { value: 'dune' } });

    const options = await screen.findAllByRole('option', {}, { timeout: 2000 });
    expect(options).toHaveLength(2);

    expect(screen.getByText('Dune: Part Two')).toBeInTheDocument();
    expect(screen.getByText('Movie')).toBeInTheDocument();
    expect(screen.getByText('Shogun')).toBeInTheDocument();
    expect(screen.getByText('TV Show')).toBeInTheDocument();
    expect(screen.queryByText('Denis Villeneuve')).not.toBeInTheDocument();

    // Missing poster uses SVG placeholder and image load error swaps to fallback SVG
    const moviePoster = screen.getByAltText('Dune: Part Two poster') as HTMLImageElement;
    fireEvent.error(moviePoster);
    expect(moviePoster.src).toContain('data:image/svg+xml');

    const callCountAfterFirstSearch = searchMultiSpy.mock.calls.length;
    expect(callCountAfterFirstSearch).toBe(1);

    // Close and re-query the identical term -> served from React Query cache with zero new API calls
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });

    const reopenedInput = screen.getByRole('combobox', { name: /Search movies and TV shows/i });
    fireEvent.change(reopenedInput, { target: { value: 'dune' } });

    const cachedOptions = await screen.findAllByRole('option', {}, { timeout: 2000 });
    expect(cachedOptions).toHaveLength(2);
    expect(searchMultiSpy).toHaveBeenCalledTimes(callCountAfterFirstSearch);
  });

  it('handles empty search responses and surfaces TMDB errors with working Retry button', async () => {
    searchMultiSpy.mockResolvedValueOnce({
      page: 1,
      total_pages: 0,
      total_results: 0,
      results: [],
    });

    useUIStore.setState({ isCommandPaletteOpen: true });
    renderPaletteWithRouter();

    const input = screen.getByRole('combobox', { name: /Search movies and TV shows/i });
    fireEvent.change(input, { target: { value: 'zzzzqqqq9999' } });

    expect(await screen.findByText(/No Matching Titles Found/i, {}, { timeout: 2000 })).toBeInTheDocument();

    // Next query rejects (initial + automatic retry) -> renders real error state, then recovers on manual Retry
    searchMultiSpy
      .mockRejectedValueOnce(new Error('TMDB rate limit exceeded'))
      .mockRejectedValueOnce(new Error('TMDB rate limit exceeded'));
    fireEvent.change(input, { target: { value: 'dune' } });

    expect(
      await screen.findByText(/Search Request Failed/i, {}, { timeout: 3500 })
    ).toBeInTheDocument();
    expect(screen.getByText(/TMDB rate limit exceeded/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /RETRY SEARCH/i }));
    expect(await screen.findByText('Dune: Part Two', {}, { timeout: 2000 })).toBeInTheDocument();
  });

  it('navigates cleanly to /movie/:id and /tv/:id with ArrowDown, ArrowUp, Enter, and click', async () => {
    useUIStore.setState({ isCommandPaletteOpen: true });
    renderPaletteWithRouter();

    const input = screen.getByRole('combobox', { name: /Search movies and TV shows/i });
    fireEvent.change(input, { target: { value: 'dune' } });

    const options = await screen.findAllByRole('option', {}, { timeout: 2000 });
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    expect(options[1]).toHaveAttribute('aria-selected', 'false');

    // Move selection to TV Show (index 1) and press Enter -> navigates to /tv/1399 and closes dialog
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(options[1]).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', options[1].id);

    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/tv/1399');
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Reopen, search again, test wrap-around ArrowUp -> ArrowDown -> Enter on Movie /movie/693134
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const reopenedInput = screen.getByRole('combobox', { name: /Search movies and TV shows/i });
    fireEvent.change(reopenedInput, { target: { value: 'dune' } });

    const secondOptions = await screen.findAllByRole('option', {}, { timeout: 2000 });
    fireEvent.keyDown(reopenedInput, { key: 'ArrowUp' });
    expect(secondOptions[1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(reopenedInput, { key: 'ArrowDown' });
    expect(secondOptions[0]).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(secondOptions[0]);
    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/movie/693134');
    });
  });

  it('opens CommandPalette from desktop Navbar button, mobile header icon, and mobile drawer', () => {
    renderPaletteWithRouter();

    // Desktop Navbar button
    fireEvent.click(screen.getByRole('button', { name: /Open Omni-Search Command Palette/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close search/i }));

    // Mobile header Search icon button
    fireEvent.click(screen.getByRole('button', { name: /^Open Search$/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close search/i }));

    // Mobile drawer Search button opens palette and closes drawer
    fireEvent.click(screen.getByRole('button', { name: /Toggle Navigation Menu/i }));
    fireEvent.click(screen.getByRole('button', { name: /Search Movies and TV Shows/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
