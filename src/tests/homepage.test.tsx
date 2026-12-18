import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Session, User } from '@supabase/supabase-js';
import DiscoveryHome from '@/components/home/DiscoveryHome';
import VerdictModal from '@/components/verdicts/VerdictModal';
import * as tmdbApi from '@/services/tmdb/api';
import * as supabaseClientModule from '@/services/supabase/client';
import * as reviewsService from '@/services/supabase/reviews';
import * as watchlistService from '@/services/supabase/watchlist';
import * as favoritesService from '@/services/supabase/favorites';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';
import { useVerdictStore } from '@/stores/verdict-store';
import { TMDBRawMovie } from '@/types/tmdb';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 1000 * 60 * 10,
      },
    },
  });
}

function renderHomepage(queryClient = createTestQueryClient()) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <DiscoveryHome />
                <VerdictModal />
              </>
            }
          />
          <Route path="/movie/:id" element={<div data-testid="movie-route">Movie Detail</div>} />
          <Route path="/tv/:id" element={<div data-testid="tv-route">TV Detail</div>} />
          <Route path="/login" element={<div data-testid="login-route">Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Phase 1 — Redesigned Homepage Integration & Behavior', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_TMDB_API_KEY', '');
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    supabaseClientModule.resetSupabaseClient();
    useUIStore.setState({
      isCommandPaletteOpen: false,
      isMobileMenuOpen: false,
      activeTrailerId: null,
      preferredRegion: 'IN',
    });
    useAuthStore.setState({
      user: null,
      session: null,
      profile: null,
      isConfigured: false,
      isInitialized: true,
      isLoading: false,
      isPasswordRecovery: false,
      authError: null,
      profileError: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    supabaseClientModule.resetSupabaseClient();
  });

  it('renders all 10 discovery sections inside DiscoveryHome in the exact redesigned order', async () => {
    const { container } = renderHomepage();

    expect(
      await screen.findByRole('heading', { level: 1, name: /Dune: Part Two/i })
    ).toBeInTheDocument();

    const sectionIds = Array.from(container.querySelectorAll('section[id]')).map(
      (el) => el.getAttribute('id')
    );

    expect(sectionIds).toEqual([
      'featured',
      'trending',
      'genres',
      'latest-releases',
      'series',
      'top-rated',
      'coming-soon',
      'calendar',
      'verdicts',
      'watchlist-teaser',
    ]);
  });

  it('opens and closes the Featured Hero trailer modal and exposes View Details link', async () => {
    renderHomepage();

    const detailsLink = await screen.findByRole('link', { name: /^View Details$/i });
    expect(detailsLink).toHaveAttribute('href', '/movie/693134');

    const watchTrailerBtn = await screen.findByRole('button', {
      name: /Watch Trailer/i,
    });
    fireEvent.click(watchTrailerBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog.querySelector('iframe')).toHaveAttribute(
      'src',
      expect.stringContaining('youtube-nocookie.com/embed/')
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('filters Browse by Genre cleanly and triggers discoverByGenre only when a genre is selected', async () => {
    vi.stubEnv('VITE_TMDB_API_KEY', 'test-live-key');
    const genreMovies: TMDBRawMovie[] = [
      {
        id: 101,
        title: 'Past Lives',
        overview: 'Two childhood friends reconnect.',
        poster_path: '/poster.jpg',
        backdrop_path: '/backdrop.jpg',
        release_date: '2023-06-02',
        vote_average: 7.9,
        vote_count: 1500,
        popularity: 90,
        genre_ids: [18],
      },
    ];

    vi.spyOn(tmdbApi, 'getMovieGenres').mockResolvedValue([
      { id: 18, name: 'Drama' },
      { id: 878, name: 'Science Fiction' },
    ]);
    vi.spyOn(tmdbApi, 'getTVGenres').mockResolvedValue([{ id: 18, name: 'Drama' }]);
    const trendingSpy = vi.spyOn(tmdbApi, 'getTrendingMovies').mockResolvedValue({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: genreMovies,
    });
    vi.spyOn(tmdbApi, 'getNowPlayingMovies').mockResolvedValue({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: genreMovies,
    });
    vi.spyOn(tmdbApi, 'getUpcomingMovies').mockResolvedValue({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: genreMovies,
    });
    vi.spyOn(tmdbApi, 'getPopularTV').mockResolvedValue({
      page: 1,
      total_pages: 1,
      total_results: 0,
      results: [],
    });
    vi.spyOn(tmdbApi, 'getTopRatedMovies').mockResolvedValue({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: genreMovies,
    });
    vi.spyOn(tmdbApi, 'getMovieVideos').mockResolvedValue({
      id: 101,
      results: [],
    });
    const discoverSpy = vi.spyOn(tmdbApi, 'discoverByGenre').mockResolvedValue({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: [
        {
          ...genreMovies[0],
          id: 202,
          title: 'Anatomy of a Fall',
        },
      ],
    });

    renderHomepage();

    expect(
      await screen.findByRole('heading', { level: 2, name: /Browse by Genre/i })
    ).toBeInTheDocument();

    // Initial render reuses cached trending query (no duplicate trending call, zero discoverByGenre calls)
    expect(trendingSpy).toHaveBeenCalledTimes(1);
    expect(discoverSpy).not.toHaveBeenCalled();

    // Clicking Drama triggers discoverByGenre(18, 'movie')
    fireEvent.click(screen.getByRole('button', { name: 'Drama' }));

    await waitFor(() => {
      expect(discoverSpy).toHaveBeenCalledWith(18, 'movie');
    });
    expect(await screen.findByText('Anatomy of a Fall')).toBeInTheDocument();
  });

  it('filters Release Calendar entries between All, Upcoming, and In Theatres', async () => {
    renderHomepage();

    const calendarHeading = await screen.findByRole('heading', {
      level: 2,
      name: /Release Calendar/i,
    });
    const calendarSection = calendarHeading.closest('section') as HTMLElement;

    expect(await within(calendarSection).findByText('Mickey 17')).toBeInTheDocument();
    expect(within(calendarSection).getByText('Poor Things')).toBeInTheDocument();

    fireEvent.click(within(calendarSection).getByRole('button', { name: /^Upcoming$/i }));
    expect(within(calendarSection).getByText('Mickey 17')).toBeInTheDocument();
    expect(within(calendarSection).queryByText('Poor Things')).not.toBeInTheDocument();

    fireEvent.click(within(calendarSection).getByRole('button', { name: /^In Theatres$/i }));
    expect(within(calendarSection).getByText('Poor Things')).toBeInTheDocument();
    expect(within(calendarSection).queryByText('Mickey 17')).not.toBeInTheDocument();
  });

  it('reuses M7 Supabase community reviews with spoiler reveal and M6 Watchlist Preview when authenticated', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://cinevault-home-test.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_home_test');
    supabaseClientModule.resetSupabaseClient();

    const mockUser = {
      id: 'user-home-1',
      email: 'critic@cinevault.dev',
      user_metadata: { display_name: 'Maya Critic' },
    } as unknown as User;

    useAuthStore.setState({
      user: mockUser,
      session: { user: mockUser } as unknown as Session,
      profile: {
        id: 'user-home-1',
        display_name: 'Maya Critic',
        avatar_url: null,
        created_at: '2026-12-01T00:00:00.000Z',
        updated_at: '2026-12-01T00:00:00.000Z',
      },
      isConfigured: true,
      isInitialized: true,
      isLoading: false,
    });

    useVerdictStore.setState({
      verdicts: [
        {
          id: 'v-1',
          userId: 'usr-a',
          displayName: 'Sarah',
          tmdbId: 693134,
          mediaType: 'movie',
          mediaTitle: 'Dune: Part Two',
          verdict: 'Masterpiece',
          isPreset: true,
          createdAt: '2026-12-10T10:00:00.000Z',
        },
      ],
    });

    vi.spyOn(reviewsService, 'fetchRecentCommunityReviews').mockResolvedValue([
      {
        id: 'rev-1',
        userId: 'usr-b',
        tmdbId: 693134,
        mediaType: 'movie',
        rating: 9,
        title: 'Monumental Cinema',
        body: 'Stunning sound design and towering sandworm climax.',
        containsSpoilers: true,
        createdAt: '2026-12-12T12:00:00.000Z',
        updatedAt: '2026-12-12T12:00:00.000Z',
        authorName: 'Maya Critic',
        authorAvatarUrl: null,
      },
    ]);

    vi.spyOn(watchlistService, 'fetchWatchlist').mockResolvedValue([
      {
        id: 'wl-1',
        user_id: 'user-home-1',
        tmdb_id: 693134,
        media_type: 'movie',
        created_at: '2026-12-12T10:00:00.000Z',
      },
    ]);
    vi.spyOn(favoritesService, 'fetchFavorites').mockResolvedValue([]);

    renderHomepage();

    // M7 Review rendered with spoiler protection
    expect(await screen.findByText('Monumental Cinema')).toBeInTheDocument();
    expect(screen.getByText(/Contains plot spoilers/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reveal/i }));
    expect(
      screen.getByText(/Stunning sound design and towering sandworm climax\./i)
    ).toBeInTheDocument();

    // M6 Watchlist Preview renders saved count and link to /watchlist
    expect(
      await screen.findByText(/1 queued in Watchlist · 0 marked in Favorites/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open My Watchlist/i })).toHaveAttribute(
      'href',
      '/watchlist'
    );
  });
});
