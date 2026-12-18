import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Session, User } from '@supabase/supabase-js';
import ReviewsSection from '@/components/reviews/ReviewsSection';
import MediaDetailPage from '@/components/details/MediaDetailPage';
import VerdictModal from '@/components/verdicts/VerdictModal';
import LoginPage from '@/components/auth/LoginPage';
import * as supabaseClientModule from '@/services/supabase/client';
import * as reviewsService from '@/services/supabase/reviews';
import * as mediaDetailsHooks from '@/hooks/useMediaDetails';
import * as watchlistService from '@/services/supabase/watchlist';
import * as favoritesService from '@/services/supabase/favorites';
import { useAuthStore } from '@/stores/auth-store';
import { useVerdictStore } from '@/stores/verdict-store';
import { DetailedMediaItem } from '@/types/details';
import { MediaReview } from '@/types/review';

const mockUser = {
  id: 'user-ui-rev-1',
  email: 'critic@cinevault.dev',
  user_metadata: { display_name: 'Devansh Critic' },
  app_metadata: {},
  aud: 'authenticated',
  created_at: '2026-12-01T00:00:00.000Z',
} as unknown as User;

const mockSession = {
  access_token: 'm7-ui-token',
  refresh_token: 'm7-ui-refresh',
  expires_in: 3600,
  token_type: 'bearer',
  user: mockUser,
} as unknown as Session;

const peerPositiveReview: MediaReview = {
  id: 'rev-peer-1',
  userId: 'user-other-1',
  tmdbId: 693134,
  mediaType: 'movie',
  rating: 9,
  title: 'Grand Visual Scale',
  body: 'Imax soundscape and editing elevate every confrontation cleanly.',
  containsSpoilers: false,
  createdAt: '2026-12-14T11:00:00.000Z',
  updatedAt: '2026-12-14T11:00:00.000Z',
  authorName: 'Sarah Jenkins',
  authorAvatarUrl: null,
};

const peerSpoilerReview: MediaReview = {
  id: 'rev-peer-2',
  userId: 'user-other-2',
  tmdbId: 693134,
  mediaType: 'movie',
  rating: 4,
  title: 'Ending Critique',
  body: 'The duel ending with Feyd-Rautha felt rushed compared to the first act.',
  containsSpoilers: true,
  createdAt: '2026-12-14T09:00:00.000Z',
  updatedAt: '2026-12-14T09:00:00.000Z',
  authorName: 'Marcus Vance',
  authorAvatarUrl: null,
};

const mockDetailItem: DetailedMediaItem = {
  id: 'movie-693134',
  rawId: 693134,
  mediaType: 'movie',
  title: 'Dune: Part Two',
  overview: 'Paul Atreides unites with Chani and the Fremen.',
  releaseDate: '2024-02-27',
  year: '2024',
  posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
  backdropUrl: 'https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
  tmdbRating: 8.5,
  tmdbVotes: '14,200',
  genres: [{ id: 878, name: 'Science Fiction' }],
  status: 'Released',
  certification: 'UA (IN)',
  runtimeMinutes: 166,
  runtimeFormatted: '2h 46m',
};

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        retryDelay: 1,
        staleTime: 1000 * 60 * 5,
      },
    },
  });
}

function PathTracker() {
  const location = useLocation();
  return <div data-testid="review-path">{location.pathname}</div>;
}

function renderReviewsSection(
  queryClient: QueryClient = createTestQueryClient(),
  initialEntry = '/movie/693134'
) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <PathTracker />
        <Routes>
          <Route
            path="/movie/:id"
            element={
              <ReviewsSection id={693134} mediaType="movie" title="Dune: Part Two" />
            }
          />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Milestone 7 — Community Reviews & Ratings UI Integration', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://cinevault-m7-ui.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_m7_ui_key');
    supabaseClientModule.resetSupabaseClient();
    useVerdictStore.setState({ verdicts: [], modalTarget: null });
    useAuthStore.setState({
      user: null,
      session: null,
      profile: null,
      isConfigured: true,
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

  it('redirects unauthenticated guests to /login on Write a Review while displaying public reviews', async () => {
    vi.spyOn(reviewsService, 'fetchTitleReviews').mockResolvedValue([
      peerPositiveReview,
    ]);

    renderReviewsSection();

    expect(await screen.findByText(/Grand Visual Scale/i)).toBeInTheDocument();
    expect(screen.getByText('9.0')).toBeInTheDocument();

    const signInReviewBtn = screen.getByRole('button', {
      name: /Sign In to Write a Review/i,
    });
    fireEvent.click(signInReviewBtn);

    expect(screen.getByTestId('review-path')).toHaveTextContent('/login');
    expect(
      screen.getByText(/Sign in to write a review for "Dune: Part Two"\./i)
    ).toBeInTheDocument();
  });

  it('renders loading skeleton, error+retry recovery, and empty states cleanly', async () => {
    let pendingReject = 2;
    const fetchSpy = vi
      .spyOn(reviewsService, 'fetchTitleReviews')
      .mockImplementation(async () => {
        if (pendingReject > 0) {
          pendingReject -= 1;
          throw new Error('The "reviews" table is not available in Supabase yet.');
        }
        return [];
      });

    renderReviewsSection();

    expect(
      await screen.findByText(/Unable to Load Community Reviews/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Retry Reviews/i }));

    expect(
      await screen.findByRole('heading', { name: /No Reviews Published Yet/i })
    ).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(3);

    // Loading indicator check on fresh mount
    vi.spyOn(reviewsService, 'fetchTitleReviews').mockReturnValueOnce(
      new Promise(() => {})
    );
    renderReviewsSection(createTestQueryClient());
    expect(
      screen.getByRole('status', { name: /Loading community reviews/i })
    ).toBeInTheDocument();
  });

  it('supports owner-only Review CRUD, validation, duplicate switch to Edit, and Delete confirmation', async () => {
    useAuthStore.setState({ user: mockUser, session: mockSession });
    const rows: MediaReview[] = [peerPositiveReview];

    vi.spyOn(reviewsService, 'fetchTitleReviews').mockImplementation(async () => [
      ...rows,
    ]);
    const createSpy = vi
      .spyOn(reviewsService, 'createReview')
      .mockImplementation(async (uid, input) => {
        const created: MediaReview = {
          id: 'rev-own-1',
          userId: uid,
          tmdbId: input.tmdbId,
          mediaType: input.mediaType,
          rating: input.rating,
          title: input.title ?? null,
          body: input.body,
          containsSpoilers: input.containsSpoilers,
          createdAt: '2026-12-14T15:00:00.000Z',
          updatedAt: '2026-12-14T15:00:00.000Z',
          authorName: 'Devansh Critic',
          authorAvatarUrl: null,
        };
        rows.unshift(created);
        return created;
      });
    vi.spyOn(reviewsService, 'updateReview').mockImplementation(
      async (_, reviewId, input) => {
        const idx = rows.findIndex((r) => r.id === reviewId);
        const updated: MediaReview = {
          ...rows[idx],
          rating: input.rating,
          title: input.title ?? null,
          body: input.body,
          containsSpoilers: input.containsSpoilers,
          updatedAt: '2026-12-14T15:10:00.000Z',
        };
        rows[idx] = updated;
        return updated;
      }
    );
    const deleteSpy = vi
      .spyOn(reviewsService, 'deleteReview')
      .mockImplementation(async (_, reviewId) => {
        const idx = rows.findIndex((r) => r.id === reviewId);
        if (idx >= 0) rows.splice(idx, 1);
      });

    renderReviewsSection();

    expect(await screen.findByText('Sarah Jenkins')).toBeInTheDocument();
    // Peer review never renders Edit/Delete buttons
    expect(
      screen.queryByRole('button', { name: /Edit your review/i })
    ).not.toBeInTheDocument();

    // Open composer
    fireEvent.click(screen.getByRole('button', { name: /Write a Review/i }));

    // Client-side validation rejects too-short review body
    fireEvent.click(screen.getByRole('button', { name: /Publish Review/i }));
    expect(
      await screen.findByText(/Review must be at least 10 characters/i)
    ).toBeInTheDocument();
    expect(createSpy).not.toHaveBeenCalled();

    // Submit valid review with rating 7
    fireEvent.click(screen.getByRole('button', { name: 'Rate 7 out of 10' }));
    fireEvent.change(screen.getByLabelText(/Review Headline/i), {
      target: { value: 'Sound Design Triumph' },
    });
    fireEvent.change(screen.getByLabelText('Your Review'), {
      target: {
        value:
          'Powerful theatrical mixing paired with relentless visual pacing.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Publish Review/i }));

    expect(
      await screen.findByText(/Sound Design Triumph/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Your Review')).toBeInTheDocument();
    // Primary button updates to Edit Your Review preventing duplicate creation
    expect(
      screen.getByRole('button', { name: 'Edit Your Review' })
    ).toBeInTheDocument();

    // Edit existing owner review
    fireEvent.click(screen.getByRole('button', { name: 'Edit your review' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rate 10 out of 10' }));
    fireEvent.change(screen.getByLabelText('Your Review'), {
      target: {
        value: 'Masterpiece after second theatrical viewing with towering score.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

    expect(
      await screen.findByText(/Your review has been updated cleanly/i)
    ).toBeInTheDocument();
    expect(screen.getByText('10/10')).toBeInTheDocument();
    expect(screen.getByText(/• Edited/i)).toBeInTheDocument();

    // Delete with confirmation (cancel first keeps review, confirm removes)
    fireEvent.click(screen.getByRole('button', { name: /Delete your review/i }));
    expect(
      screen.getByText(/Delete this review permanently\?/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(deleteSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Delete your review/i }));
    const confirmDeleteBtn = screen.getByRole('button', { name: /Confirm Delete/i });
    fireEvent.pointerDown(confirmDeleteBtn);

    await waitFor(
      () => {
        expect(deleteSpy).toHaveBeenCalledWith(mockUser.id, 'rev-own-1');
        expect(screen.queryByText('Sound Design Triumph')).not.toBeInTheDocument();
      },
      { timeout: 2500 }
    );
  });

  it('handles Spoiler warnings/reveal, Sorting, Rating filters, and preserves Community Verdicts on MediaDetailPage', async () => {
    const lowReview: MediaReview = {
      id: 'rev-low-1',
      userId: 'user-other-3',
      tmdbId: 693134,
      mediaType: 'movie',
      rating: 2,
      title: 'Did Not Connect',
      body: 'Emotional beats felt too distant across the runtime.',
      containsSpoilers: false,
      createdAt: '2026-12-14T12:00:00.000Z',
      updatedAt: '2026-12-14T12:00:00.000Z',
      authorName: 'Alex Mercer',
      authorAvatarUrl: null,
    };

    vi.spyOn(reviewsService, 'fetchTitleReviews').mockResolvedValue([
      lowReview, // rating 2, newest 12:00
      peerPositiveReview, // rating 9, 11:00
      peerSpoilerReview, // rating 4 (spoiler), 09:00
    ]);

    vi.spyOn(watchlistService, 'fetchWatchlist').mockResolvedValue([]);
    vi.spyOn(favoritesService, 'fetchFavorites').mockResolvedValue([]);
    vi.spyOn(mediaDetailsHooks, 'useMediaDetails').mockReturnValue({
      data: { details: mockDetailItem, isMockMode: false },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof mediaDetailsHooks.useMediaDetails>);
    vi.spyOn(mediaDetailsHooks, 'useMediaVideos').mockReturnValue({
      data: { primaryTrailer: null, trailers: [], isMockMode: false },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof mediaDetailsHooks.useMediaVideos>);
    vi.spyOn(mediaDetailsHooks, 'useMediaCredits').mockReturnValue({
      data: {
        cast: [],
        crew: { directors: [], writers: [], cinematographers: [], creators: [] },
        isMockMode: false,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof mediaDetailsHooks.useMediaCredits>);
    vi.spyOn(mediaDetailsHooks, 'useWatchProviders').mockReturnValue({
      data: { providers: null, isMockMode: false },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof mediaDetailsHooks.useWatchProviders>);

    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <MemoryRouter initialEntries={['/movie/693134']}>
          <Routes>
            <Route
              path="/movie/:id"
              element={
                <>
                  <MediaDetailPage mediaType="movie" />
                  <VerdictModal />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    // Wait for reviews to render cleanly
    expect(await screen.findByText('Alex Mercer')).toBeInTheDocument();

    // Spoiler body is concealed behind Spoiler Warning initially
    expect(
      screen.queryByText(/Feyd-Rautha felt rushed/i)
    ).not.toBeInTheDocument();
    const revealBtn = screen.getByRole('button', { name: /Reveal Spoiler/i });
    expect(revealBtn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(revealBtn);
    expect(screen.getByText(/Feyd-Rautha felt rushed/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hide Spoiler/i }));
    expect(
      screen.queryByText(/Feyd-Rautha felt rushed/i)
    ).not.toBeInTheDocument();

    // Sort Highest Rated -> Sarah Jenkins (9) comes before Alex Mercer (2)
    fireEvent.click(screen.getByRole('button', { name: /Highest Rated/i }));
    let headings = screen.getAllByRole('article', { name: /Review by /i });
    expect(headings[0]).toHaveAttribute('aria-label', 'Review by Sarah Jenkins');

    // Sort Lowest Rated -> Alex Mercer (2) comes first
    fireEvent.click(screen.getByRole('button', { name: /Lowest Rated/i }));
    headings = screen.getAllByRole('article', { name: /Review by /i });
    expect(headings[0]).toHaveAttribute('aria-label', 'Review by Alex Mercer');

    // Filter Positive -> only Sarah Jenkins (9)
    fireEvent.click(screen.getByRole('button', { name: /Positive \(1\)/i }));
    expect(screen.getByText('Sarah Jenkins')).toBeInTheDocument();
    expect(screen.queryByText('Alex Mercer')).not.toBeInTheDocument();

    // Filter Mixed -> only Marcus Vance (4)
    fireEvent.click(screen.getByRole('button', { name: /Mixed \(1\)/i }));
    expect(screen.getByText('Marcus Vance')).toBeInTheDocument();
    expect(screen.queryByText('Sarah Jenkins')).not.toBeInTheDocument();

    // Filter All -> restores all 3
    fireEvent.click(screen.getByRole('button', { name: /All \(3\)/i }));
    expect(
      screen.getAllByRole('article', { name: /Review by /i })
    ).toHaveLength(3);

    // Existing Community Verdict CTA on Hero remains intact
    fireEvent.click(
      screen.getByRole('button', { name: /Cast community verdict for Dune: Part Two/i })
    );
    expect(
      await screen.findByText(/THE COMMUNITY VERDICT/i)
    ).toBeInTheDocument();
  });
});
