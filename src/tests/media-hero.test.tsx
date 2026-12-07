import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MediaDetailHero from '@/components/details/MediaDetailHero';
import MovieCard from '@/components/home/MovieCard';
import { DetailedMediaItem } from '@/types/details';
import { NormalizedMediaItem } from '@/types/media';
import { useVerdictStore } from '@/stores/verdict-store';

const mockMovieDetails: DetailedMediaItem = {
  id: 'movie-693134',
  rawId: 693134,
  mediaType: 'movie',
  title: 'Dune: Part Two',
  originalTitle: 'Dune: Part Two',
  tagline: 'Long live the fighters.',
  overview: 'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen.',
  releaseDate: '2024-03-01',
  year: '2024',
  posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
  backdropUrl: 'https://image.tmdb.org/t/p/w1280/uhUO7vQQKvCTfQWubOt5MAKokbL.jpg',
  tmdbRating: 8.5,
  tmdbVotes: '14,200',
  genres: [
    { id: 878, name: 'Science Fiction' },
    { id: 12, name: 'Adventure' },
  ],
  status: 'Released',
  certification: 'UA (IN)',
  runtimeMinutes: 166,
  runtimeFormatted: '2h 46m',
  budgetFormatted: '$190.0M',
  revenueFormatted: '$714.4M',
};

const mockTVDetails: DetailedMediaItem = {
  id: 'tv-126308',
  rawId: 126308,
  mediaType: 'tv',
  title: 'Shōgun',
  originalTitle: 'Shōgun',
  tagline: 'Destiny is a beast you cannot tame.',
  overview: 'When a mysterious European ship is found marooned in a nearby fishing village, Lord Toranaga discovers secrets.',
  releaseDate: '2024-02-27',
  year: '2024',
  posterUrl: 'https://image.tmdb.org/t/p/w500/shogun.jpg',
  backdropUrl: 'https://image.tmdb.org/t/p/w1280/shogun_backdrop.jpg',
  tmdbRating: 8.7,
  tmdbVotes: '4,500',
  genres: [
    { id: 18, name: 'Drama' },
    { id: 10768, name: 'War & Politics' },
  ],
  status: 'Returning Series',
  certification: 'A (IN)',
  numberOfSeasons: 1,
  numberOfEpisodes: 10,
  episodeRuntimeFormatted: '60m',
};

const mockMovieItem: NormalizedMediaItem = {
  id: 'movie-693134',
  rawId: 693134,
  mediaType: 'movie',
  title: 'Dune: Part Two',
  year: '2024',
  releaseDate: '2024-03-01',
  synopsis: 'Paul Atreides unites with Chani.',
  posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
  backdropUrl: 'https://image.tmdb.org/t/p/w1280/uhUO7vQQKvCTfQWubOt5MAKokbL.jpg',
  tmdbRating: 8.5,
  tmdbVotes: '14,200',
  genreIds: [878, 12],
  genreNames: ['Science Fiction', 'Adventure'],
  popularity: 120.5,
};

const mockTVItem: NormalizedMediaItem = {
  id: 'tv-126308',
  rawId: 126308,
  mediaType: 'tv',
  title: 'Shōgun',
  year: '2024',
  releaseDate: '2024-02-27',
  synopsis: 'Lord Toranaga discovers secrets.',
  posterUrl: 'https://image.tmdb.org/t/p/w500/shogun.jpg',
  backdropUrl: 'https://image.tmdb.org/t/p/w1280/shogun_backdrop.jpg',
  tmdbRating: 8.7,
  tmdbVotes: '4,500',
  genreIds: [18],
  genreNames: ['Drama'],
  popularity: 95.2,
};

describe('Milestone 3 Phase 3 — MediaDetailHero Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all movie metadata, tagline, certification and scores properly', () => {
    render(
      <MemoryRouter>
        <MediaDetailHero details={mockMovieDetails} hasTrailer={true} />
      </MemoryRouter>
    );

    // Title and Original Title
    expect(screen.getByRole('heading', { level: 1, name: /Dune: Part Two/i })).toBeInTheDocument();
    expect(screen.getByText(/Original Title:/i)).toBeInTheDocument();

    // Badges
    expect(screen.getByText('movie')).toBeInTheDocument();
    expect(screen.getByText('2024')).toBeInTheDocument();
    expect(screen.getByText('2h 46m')).toBeInTheDocument();
    expect(screen.getByText('UA (IN)')).toBeInTheDocument();
    expect(screen.getByText('8.5/10')).toBeInTheDocument();

    // Tagline and synopsis
    expect(screen.getByText('"Long live the fighters."')).toBeInTheDocument();
    expect(screen.getByText(/Follow the mythic journey of Paul Atreides/i)).toBeInTheDocument();

    // Genres
    expect(screen.getByText('Science Fiction')).toBeInTheDocument();
    expect(screen.getByText('Adventure')).toBeInTheDocument();

    // Watch Trailer CTA
    expect(screen.getByRole('button', { name: /Jump to trailer section/i })).toBeInTheDocument();
  });

  it('renders TV metadata with season/episode information', () => {
    render(
      <MemoryRouter>
        <MediaDetailHero details={mockTVDetails} hasTrailer={false} />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /Shōgun/i })).toBeInTheDocument();
    expect(screen.getByText('tv')).toBeInTheDocument();
    expect(screen.getByText(/1 Season/i)).toBeInTheDocument();
    expect(screen.getByText(/10 Ep/i)).toBeInTheDocument();

    // Unlisted trailer fallback
    expect(screen.getByText(/\[ TRAILER UNLISTED \]/i)).toBeInTheDocument();
  });

  it('calls onWatchTrailer when WATCH TRAILER CTA is clicked', () => {
    const handleWatchTrailer = vi.fn();
    render(
      <MemoryRouter>
        <MediaDetailHero details={mockMovieDetails} hasTrailer={true} onWatchTrailer={handleWatchTrailer} />
      </MemoryRouter>
    );

    const trailerBtn = screen.getByRole('button', { name: /Jump to trailer section/i });
    fireEvent.click(trailerBtn);
    expect(handleWatchTrailer).toHaveBeenCalledTimes(1);
  });

  it('toggles Vault save state and displays status toast', () => {
    render(
      <MemoryRouter>
        <MediaDetailHero details={mockMovieDetails} />
      </MemoryRouter>
    );

    const vaultBtn = screen.getByRole('button', { name: /ADD TO VAULT/i });
    expect(vaultBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(vaultBtn);
    expect(screen.getByRole('button', { name: /SAVED TO VAULT/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(/Saved to Vault/i);

    fireEvent.click(vaultBtn);
    expect(screen.getByRole('button', { name: /ADD TO VAULT/i })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent(/Removed from Vault/i);
  });

  it('triggers openVerdictModal when CAST VERDICT button is clicked', () => {
    const openModalSpy = vi.spyOn(useVerdictStore.getState(), 'openVerdictModal');

    render(
      <MemoryRouter>
        <MediaDetailHero details={mockMovieDetails} />
      </MemoryRouter>
    );

    const verdictBtn = screen.getByRole('button', { name: /Cast community verdict for Dune: Part Two/i });
    fireEvent.click(verdictBtn);

    expect(openModalSpy).toHaveBeenCalledWith({
      tmdbId: 693134,
      mediaType: 'movie',
      mediaTitle: 'Dune: Part Two',
    });
  });

  it('does not render a duplicate CAST VERDICT button when a title has 0 verdicts', () => {
    render(
      <MemoryRouter>
        <MediaDetailHero
          details={{ ...mockTVDetails, rawId: 32573, title: 'Strike Back' }}
          hasTrailer={true}
        />
      </MemoryRouter>
    );

    const castVerdictButtons = screen.getAllByText(/CAST VERDICT/i);
    expect(castVerdictButtons.length).toBe(1);
  });
});

describe('Milestone 3 Phase 3 — MovieCard Navigation Linking', () => {
  it('renders poster and title links navigating to /movie/:id for movies', () => {
    render(
      <MemoryRouter>
        <MovieCard item={mockMovieItem} />
      </MemoryRouter>
    );

    // Poster Link
    const posterLink = screen.getByRole('link', { name: /View details for Dune: Part Two/i });
    expect(posterLink).toBeInTheDocument();
    expect(posterLink).toHaveAttribute('href', '/movie/693134');

    // Title Link
    const titleLink = screen.getByRole('link', { name: 'Dune: Part Two' });
    expect(titleLink).toBeInTheDocument();
    expect(titleLink).toHaveAttribute('href', '/movie/693134');
  });

  it('renders poster and title links navigating to /tv/:id for TV shows', () => {
    render(
      <MemoryRouter>
        <MovieCard item={mockTVItem} />
      </MemoryRouter>
    );

    // Poster Link
    const posterLink = screen.getByRole('link', { name: /View details for Shōgun/i });
    expect(posterLink).toBeInTheDocument();
    expect(posterLink).toHaveAttribute('href', '/tv/126308');

    // Title Link
    const titleLink = screen.getByRole('link', { name: 'Shōgun' });
    expect(titleLink).toBeInTheDocument();
    expect(titleLink).toHaveAttribute('href', '/tv/126308');
  });

  it('maintains non-nested bookmark button functioning independently from links', () => {
    render(
      <MemoryRouter>
        <MovieCard item={mockMovieItem} />
      </MemoryRouter>
    );

    const bookmarkBtn = screen.getByRole('button', { name: /Save Dune: Part Two to vault/i });
    expect(bookmarkBtn).toBeInTheDocument();
    fireEvent.click(bookmarkBtn);
    expect(screen.getByRole('button', { name: /Remove Dune: Part Two from vault/i })).toBeInTheDocument();
  });
});
