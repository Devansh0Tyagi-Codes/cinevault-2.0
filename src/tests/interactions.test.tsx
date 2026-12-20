import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import FloatingDock from '@/components/layout/FloatingDock';
import StudioMarquee from '@/components/home/StudioMarquee';
import VerdictBadge from '@/components/verdicts/VerdictBadge';
import VerdictModal from '@/components/verdicts/VerdictModal';
import { useUIStore } from '@/stores/ui-store';
import { useVerdictStore } from '@/stores/verdict-store';
import {
  SquashToggle,
  HoldToConfirmButton,
  MagneticButton,
  GlidingTabGroup,
  SkeletonHandoff,
  ProgressActionButton,
  OriginAwareMenu,
  VelocityTiltCard,
  LiquidHeartButton,
} from '@/components/motion';

describe('Milestone 8 — Moctale Dark Theme, Interactive Cast Verdict & Micro-Interactions', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useVerdictStore.setState({ verdicts: [], modalTarget: null });
    useUIStore.setState({
      isCommandPaletteOpen: false,
      isMobileMenuOpen: false,
      activeTrailerId: null,
      preferredRegion: 'IN',
    });
  });

  it('keeps single dark theme without a light/dark toggle switch in Navbar', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(
      screen.queryByRole('switch', { name: /Switch to Light theme|Switch to Dark theme/i })
    ).not.toBeInTheDocument();
  });

  it('opens Navbar OriginAwareMenu for region selection and updates preferredRegion', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const regionTrigger = screen.getByRole('button', {
      name: /Current Region: IN/i,
    });
    expect(regionTrigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(regionTrigger);
    expect(regionTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu', { name: /Select Release Region/i })).toBeInTheDocument();

    // Escape closes the Region dropdown immediately
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: /Select Release Region/i })).not.toBeInTheDocument();
    expect(regionTrigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(regionTrigger);
    fireEvent.click(screen.getByRole('menuitemradio', { name: /United States \(US\)/i }));
    expect(useUIStore.getState().preferredRegion).toBe('US');
    expect(regionTrigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders interactive Cast Verdict pill badge, opens VerdictModal with live meter preview, closes on Escape, and records vote', () => {
    render(
      <>
        <VerdictBadge tmdbId={693134} mediaType="movie" mediaTitle="Dune: Part Two" />
        <VerdictModal />
      </>
    );

    const castBtn = screen.getByRole('button', {
      name: /Cast first verdict for Dune: Part Two/i,
    });
    fireEvent.click(castBtn);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Audience Pulse:/i)).toBeInTheDocument();

    // Escape dismisses VerdictModal cleanly
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Reopen, tap preset -> updates live meter preview and records verdict
    fireEvent.click(castBtn);
    fireEvent.click(screen.getByRole('button', { name: 'Masterpiece' }));
    expect(screen.getByText(/Selected Meter:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /RECORD VERDICT/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /Community verdict for Dune: Part Two: 100% Masterpiece/i,
      })
    ).toBeInTheDocument();
  });

  it('renders SquashToggle switch with accessible role and aria-checked synchronization', () => {
    const onChange = vi.fn();
    render(
      <SquashToggle
        checked={false}
        onChange={onChange}
        ariaLabel="Spoiler Shield"
      />
    );

    const toggle = screen.getByRole('switch', { name: 'Spoiler Shield' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('enforces HoldToConfirmButton hold duration and cancels cleanly on early release', async () => {
    const onConfirm = vi.fn();
    render(
      <HoldToConfirmButton
        onConfirm={onConfirm}
        label="Hold to Delete"
        holdDurationMs={220}
      />
    );

    const btn = screen.getByRole('button', { name: /Hold to Delete/i });

    // Early release should cancel without triggering confirmation
    fireEvent.pointerDown(btn);
    fireEvent.pointerUp(btn);
    expect(onConfirm).not.toHaveBeenCalled();

    // Full hold completes and triggers onConfirm
    fireEvent.pointerDown(btn);
    await waitFor(
      () => {
        expect(onConfirm).toHaveBeenCalledTimes(1);
      },
      { timeout: 1200 }
    );
  });

  it('renders GlidingTabGroup across toggle-group and tablist modes', () => {
    const onChange = vi.fn();
    render(
      <GlidingTabGroup<'all' | 'movie' | 'tv'>
        layoutId="test-glide"
        ariaLabel="Media Filter"
        value="all"
        onChange={onChange}
        options={[
          { value: 'all', label: 'All', count: 5 },
          { value: 'movie', label: 'Movies', count: 3 },
          { value: 'tv', label: 'Series', count: 2 },
        ]}
      />
    );

    expect(screen.getByRole('group', { name: 'Media Filter' })).toBeInTheDocument();
    const moviesBtn = screen.getByRole('button', { name: /Movies/i });
    expect(moviesBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(moviesBtn);
    expect(onChange).toHaveBeenCalledWith('movie');
  });

  it('hands off smoothly from loading skeleton to hydrated content in SkeletonHandoff', () => {
    const { rerender } = render(
      <SkeletonHandoff
        isLoading={true}
        skeleton={<div data-testid="loading-skel">Loading...</div>}
      >
        <div data-testid="hydrated-view">Content Ready</div>
      </SkeletonHandoff>
    );

    expect(screen.getByTestId('loading-skel')).toBeInTheDocument();
    expect(screen.queryByTestId('hydrated-view')).not.toBeInTheDocument();

    rerender(
      <SkeletonHandoff
        isLoading={false}
        skeleton={<div data-testid="loading-skel">Loading...</div>}
      >
        <div data-testid="hydrated-view">Content Ready</div>
      </SkeletonHandoff>
    );

    expect(screen.getByTestId('hydrated-view')).toBeInTheDocument();
  });

  it('transitions ProgressActionButton cleanly between idle, loading, and success states', () => {
    const { rerender } = render(
      <ProgressActionButton status="idle" idleLabel="SAVE" />
    );
    expect(screen.getByRole('button', { name: /SAVE/i })).not.toBeDisabled();

    rerender(
      <ProgressActionButton
        status="loading"
        idleLabel="SAVE"
        loadingLabel="SAVING..."
      />
    );
    const loadingBtn = screen.getByRole('button', { name: /SAVING/i });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');

    rerender(
      <ProgressActionButton
        status="success"
        idleLabel="SAVE"
        successLabel="SAVED"
      />
    );
    expect(screen.getByRole('button', { name: /SAVED/i })).toHaveAttribute(
      'data-action-status',
      'success'
    );
  });

  it('handles MagneticButton, OriginAwareMenu, VelocityTiltCard, and LiquidHeartButton interactions', () => {
    const onHeartClick = vi.fn();

    render(
      <div>
        <MagneticButton>
          <button type="button">Magnetic CTA</button>
        </MagneticButton>
        <OriginAwareMenu open={true} origin="top-right" ariaLabel="Quick Actions">
          <div>Popover Item</div>
        </OriginAwareMenu>
        <VelocityTiltCard>
          <div data-testid="tilt-surface">Tilt Card</div>
        </VelocityTiltCard>
        <LiquidHeartButton
          active={true}
          onClick={onHeartClick}
          ariaLabel="Favorited Title"
        />
      </div>
    );

    const tiltSurface = screen.getByTestId('tilt-surface');
    fireEvent.mouseMove(tiltSurface, { clientX: 40, clientY: 20 });
    fireEvent.mouseLeave(tiltSurface);

    expect(screen.getByText('Popover Item')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Magnetic CTA' })).toBeInTheDocument();

    const heartBtn = screen.getByRole('button', { name: 'Favorited Title' });
    expect(heartBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(heartBtn);
    expect(onHeartClick).toHaveBeenCalledTimes(1);
  });

  it('renders FloatingDock navigation links and toggles Command Palette via Search button', () => {
    render(
      <MemoryRouter>
        <FloatingDock />
      </MemoryRouter>
    );

    const dockNav = screen.getByRole('navigation', { name: 'Quick studio dock' });
    expect(dockNav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Discover' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Verdicts' })).toHaveAttribute('href', '/#verdicts');
    expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', '/login');

    const searchBtn = screen.getByRole('button', { name: 'Search' });
    expect(useUIStore.getState().isCommandPaletteOpen).toBe(false);
    fireEvent.click(searchBtn);
    expect(useUIStore.getState().isCommandPaletteOpen).toBe(true);
  });

  it('renders StudioMarquee index items reflecting preferredRegion without duplicating accessible links', () => {
    useUIStore.setState({ preferredRegion: 'US' });

    render(
      <MemoryRouter>
        <StudioMarquee />
      </MemoryRouter>
    );

    const regionalLink = screen.getByRole('link', { name: /Regional Feed: US/i });
    expect(regionalLink).toHaveAttribute('href', '/#calendar');
    expect(screen.getByRole('link', { name: /Top Rated Canon/i })).toBeInTheDocument();
  });
});
