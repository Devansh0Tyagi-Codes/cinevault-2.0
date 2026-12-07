import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CastCarousel from '@/components/details/CastCarousel';
import TrailerPlayer from '@/components/details/TrailerPlayer';
import WhereToWatch from '@/components/details/WhereToWatch';
import MediaDetailPage from '@/components/details/MediaDetailPage';
import ScrollManager from '@/components/common/ScrollManager';
import { CastMember, CrewLeadership, VideoTrailer } from '@/types/details';
import * as mediaDetailsHooks from '@/hooks/useMediaDetails';

const mockCast: CastMember[] = [
  {
    id: 1,
    name: 'Timothée Chalamet',
    character: 'Paul Atreides',
    profileUrl: 'https://image.tmdb.org/t/p/w185/BE2sdjpgsa2rNTFa66f7upkaOP.jpg',
    order: 0,
  },
  {
    id: 2,
    name: 'Zendaya',
    character: 'Chani',
    profileUrl: 'https://image.tmdb.org/t/p/w185/r2JIGpI5nU1O8323mFkY9m74H6x.jpg',
    order: 1,
  },
];

const mockCrew: CrewLeadership = {
  directors: ['Denis Villeneuve'],
  writers: ['Denis Villeneuve', 'Jon Spaihts'],
  cinematographers: ['Greig Fraser'],
  creators: ['Frank Herbert'],
};

const mockTrailers: VideoTrailer[] = [
  {
    id: 'vid-1',
    name: 'Official Main Trailer',
    key: 'U2Qp5pL3ovA',
    site: 'YouTube',
    type: 'Trailer',
    isOfficial: true,
    publishedAt: '2023-12-15T14:00:00Z',
  },
  {
    id: 'vid-2',
    name: 'Teaser Trailer',
    key: 'Way9Dexny3w',
    site: 'YouTube',
    type: 'Teaser',
    isOfficial: true,
    publishedAt: '2023-05-03T16:00:00Z',
  },
];

describe('Milestone 3 Phase 4 — CastCarousel Component', () => {
  it('renders cast ensemble cards and crew leadership details', () => {
    render(<CastCarousel cast={mockCast} crew={mockCrew} />);

    // Header
    expect(screen.getByRole('heading', { level: 2, name: /Cast & Crew Leadership/i })).toBeInTheDocument();

    // Crew leadership roles
    expect(screen.getByText(/Director/i)).toBeInTheDocument();
    expect(screen.getByText('Denis Villeneuve')).toBeInTheDocument();
    expect(screen.getByText(/Screenplay \/ Writer/i)).toBeInTheDocument();
    expect(screen.getByText('Denis Villeneuve, Jon Spaihts')).toBeInTheDocument();
    expect(screen.getByText('Cinematography')).toBeInTheDocument();
    expect(screen.getByText('Greig Fraser')).toBeInTheDocument();
    expect(screen.getByText(/Creator/i)).toBeInTheDocument();

    // Cast members
    expect(screen.getByText('Timothée Chalamet')).toBeInTheDocument();
    expect(screen.getByText('Paul Atreides')).toBeInTheDocument();
    expect(screen.getByText('Zendaya')).toBeInTheDocument();
    expect(screen.getByText('Chani')).toBeInTheDocument();
  });

  it('renders graceful empty state when cast list is empty', () => {
    render(
      <CastCarousel
        cast={[]}
        crew={{ directors: [], writers: [], cinematographers: [], creators: [] }}
      />
    );

    expect(screen.getByText(/CAST INFORMATION HAS NOT BEEN PUBLISHED/i)).toBeInTheDocument();
  });

  it('renders skeleton pulse while loading', () => {
    render(
      <CastCarousel
        cast={[]}
        crew={{ directors: [], writers: [], cinematographers: [], creators: [] }}
        isLoading={true}
      />
    );

    expect(screen.getByLabelText(/Loading cast and crew/i)).toBeInTheDocument();
  });

  it('renders error state with retry callback', () => {
    const handleRetry = vi.fn();
    render(
      <CastCarousel
        cast={[]}
        crew={{ directors: [], writers: [], cinematographers: [], creators: [] }}
        isError={true}
        onRetry={handleRetry}
      />
    );

    expect(screen.getByText(/Cast & Crew Information Unavailable/i)).toBeInTheDocument();
    const retryBtn = screen.getByRole('button', { name: /RETRY REQUEST/i });
    fireEvent.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });
});

describe('Milestone 3 Phase 4 — TrailerPlayer Component', () => {
  it('displays only ONE official trailer and omits multiple-video clip selector', () => {
    render(
      <TrailerPlayer
        primaryTrailer={mockTrailers[0]}
        title="Dune: Part Two"
      />
    );

    // Section anchor ID
    const section = document.getElementById('trailer-section');
    expect(section).toBeInTheDocument();

    // YouTube iframe embed
    const iframe = screen.getByTitle(/Dune: Part Two — Official Main Trailer/i);
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/U2Qp5pL3ovA?rel=0&modestbranding=1'
    );
    // Explicitly verify no autoplay parameter exists
    expect(iframe.getAttribute('src')).not.toContain('autoplay=1');

    // External YouTube watch button with safe rel attributes
    const externalLink = screen.getByRole('link', { name: /Watch Official Main Trailer directly on YouTube/i });
    expect(externalLink).toBeInTheDocument();
    expect(externalLink).toHaveAttribute('href', 'https://www.youtube.com/watch?v=U2Qp5pL3ovA');
    expect(externalLink).toHaveAttribute('target', '_blank');
    expect(externalLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Verify clip switcher is NOT rendered
    expect(screen.queryByText(/Available Clips:/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Teaser Trailer/i })).not.toBeInTheDocument();
  });

  it('renders clean and simple Trailer unavailable state when no trailer exists', () => {
    render(
      <TrailerPlayer
        primaryTrailer={null}
        title="Indie Art Project"
      />
    );

    expect(screen.getByText(/Trailer Unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/STATUS: TRAILER UNLISTED/i)).toBeInTheDocument();
  });
});

describe('Milestone 3 Phase 4 — WhereToWatch Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    vi.clearAllMocks();
  });

  it('renders default region IN with Stream, Rent, and Buy provider sections', () => {
    vi.spyOn(mediaDetailsHooks, 'useWatchProviders').mockReturnValue({
      data: {
        providers: {
          region: 'IN',
          link: 'https://www.themoviedb.org/movie/693134/watch?locale=IN',
          flatrate: [
            { id: 8, name: 'Netflix', logoUrl: 'https://image.tmdb.org/t/p/w92/netflix.jpg', displayPriority: 0 },
          ],
          rent: [
            { id: 2, name: 'Apple TV', logoUrl: 'https://image.tmdb.org/t/p/w92/apple.jpg', displayPriority: 1 },
          ],
          buy: [
            { id: 3, name: 'Google Play', logoUrl: 'https://image.tmdb.org/t/p/w92/google.jpg', displayPriority: 2 },
          ],
        },
        isMockMode: false,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(
      <QueryClientProvider client={queryClient}>
        <WhereToWatch id={693134} mediaType="movie" title="Dune: Part Two" />
      </QueryClientProvider>
    );

    // Default region indicator
    expect(screen.getByRole('button', { name: /Select region India/i })).toHaveAttribute('aria-pressed', 'true');

    // Categorized sections
    expect(screen.getByText('Stream')).toBeInTheDocument();
    expect(screen.getByText('Netflix')).toBeInTheDocument();
    expect(screen.getByText('Rent')).toBeInTheDocument();
    expect(screen.getByText('Apple TV')).toBeInTheDocument();
    expect(screen.getByText('Buy')).toBeInTheDocument();
    expect(screen.getByText('Google Play')).toBeInTheDocument();

    // External JustWatch Link
    const justWatchLink = screen.getByRole('link', { name: /View complete streaming options on JustWatch/i });
    expect(justWatchLink).toBeInTheDocument();
    expect(justWatchLink).toHaveAttribute('href', 'https://www.themoviedb.org/movie/693134/watch?locale=IN');

    // Required TMDB & JustWatch attribution notice
    expect(screen.getByText(/JUSTWATCH & TMDB DATA ATTRIBUTION/i)).toBeInTheDocument();
    expect(screen.getByText(/Streaming availability data is provided courtesy of JustWatch via The Movie Database/i)).toBeInTheDocument();
  });

  it('renders graceful empty state when no providers exist for the selected region', () => {
    vi.spyOn(mediaDetailsHooks, 'useWatchProviders').mockReturnValue({
      data: {
        providers: {
          region: 'AU',
          link: 'https://www.themoviedb.org/movie/693134/watch?locale=AU',
          flatrate: [],
          rent: [],
          buy: [],
        },
        isMockMode: false,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(
      <QueryClientProvider client={queryClient}>
        <WhereToWatch id={693134} mediaType="movie" title="Dune: Part Two" />
      </QueryClientProvider>
    );

    expect(screen.getByRole('heading', { level: 3, name: /No Providers Registered in/i })).toBeInTheDocument();
    expect(screen.getByText(/No streaming, rental, or purchase options are currently registered/i)).toBeInTheDocument();
  });

  it('handles provider logo load errors with graceful SVG fallback', () => {
    vi.spyOn(mediaDetailsHooks, 'useWatchProviders').mockReturnValue({
      data: {
        providers: {
          region: 'IN',
          flatrate: [
            { id: 999, name: 'Rare Regional Streamer', logoUrl: 'https://image.tmdb.org/t/p/w92/broken.jpg', displayPriority: 0 },
          ],
          rent: [],
          buy: [],
        },
        isMockMode: false,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(
      <QueryClientProvider client={queryClient}>
        <WhereToWatch id={693134} mediaType="movie" title="Dune: Part Two" />
      </QueryClientProvider>
    );

    const logoImg = screen.getByAltText(/Rare Regional Streamer logo/i);
    expect(logoImg).toBeInTheDocument();

    // Trigger image error
    fireEvent.error(logoImg);
    expect(logoImg).toHaveAttribute('src', expect.stringContaining('data:image/svg+xml'));
  });
});

describe('Milestone 3 Phase 5 — MediaDetailPage Integration & Error States', () => {
  it('renders ErrorCard with retry button when TMDB detail request fails', () => {
    const testQueryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const handleRefetch = vi.fn();
    vi.spyOn(mediaDetailsHooks, 'useMediaDetails').mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('HTTP 404: The requested media resource was not found in TMDB registry.'),
      refetch: handleRefetch,
    } as any);

    render(
      <QueryClientProvider client={testQueryClient}>
        <MemoryRouter initialEntries={['/movie/999999999']}>
          <Routes>
            <Route path="/movie/:id" element={<MediaDetailPage mediaType="movie" />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(screen.getByText(/Media Details Unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/The requested media resource was not found/i)).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /RETRY REQUEST/i });
    fireEvent.click(retryBtn);
    expect(handleRefetch).toHaveBeenCalledTimes(1);
  });
});

describe('Milestone 3 UX Refinements — ScrollManager Component', () => {
  it('scrolls window to (0, 0) on initial route load', () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/tv/32573']}>
        <ScrollManager />
      </MemoryRouter>
    );

    expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
  });

  it('resets scroll to (0, 0) on PUSH to detail and restores Discovery scroll on Back (POP)', () => {
    let currentY = 2200;
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      get: () => currentY,
    });
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation((_x, y?: number) => {
      if (typeof y === 'number') currentY = y;
    });

    function NavHarness() {
      const navigate = useNavigate();
      return (
        <div>
          <button onClick={() => navigate('/tv/456')}>Open Detail</button>
          <button onClick={() => navigate(-1)}>Go Back</button>
        </div>
      );
    }

    render(
      <MemoryRouter initialEntries={['/']}>
        <ScrollManager />
        <NavHarness />
      </MemoryRouter>
    );

    // Simulate user scrolling down Discovery to 2200 before clicking a card
    currentY = 2200;
    fireEvent.scroll(window);

    // 1. Click card -> PUSH to /tv/456 must synchronously reset scroll to (0, 0)
    fireEvent.click(screen.getByRole('button', { name: 'Open Detail' }));
    expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    expect(currentY).toBe(0);

    // 2. Click Back -> POP to / must restore 2200
    fireEvent.click(screen.getByRole('button', { name: 'Go Back' }));
    expect(scrollToSpy).toHaveBeenCalledWith(0, 2200);
    expect(currentY).toBe(2200);
  });
});
