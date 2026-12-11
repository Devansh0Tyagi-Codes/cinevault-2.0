import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import Navbar from '@/components/layout/Navbar';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LoginPage from '@/components/auth/LoginPage';
import SignUpPage from '@/components/auth/SignUpPage';
import ForgotPasswordPage from '@/components/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/components/auth/ResetPasswordPage';
import ProfilePage from '@/components/auth/ProfilePage';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';
import * as supabaseClientModule from '@/services/supabase/client';
import * as supabaseAuthService from '@/services/supabase/auth';
import * as supabaseProfilesService from '@/services/supabase/profiles';
import {
  getSafeRedirectPath,
  validateAvatarUrl,
  validateDisplayName,
  validateEmail,
  validatePassword,
} from '@/lib/auth-validation';
import { UserProfile } from '@/types/auth';

const mockUser = {
  id: 'user-uuid-101',
  email: 'aarav@cinevault.dev',
  user_metadata: { display_name: 'Aarav Verma' },
  app_metadata: {},
  aud: 'authenticated',
  created_at: '2026-12-01T10:00:00.000Z',
} as unknown as User;

const mockSession = {
  access_token: 'mock-session-token',
  refresh_token: 'mock-refresh-token',
  expires_in: 3600,
  token_type: 'bearer',
  user: mockUser,
} as unknown as Session;

const mockProfile: UserProfile = {
  id: 'user-uuid-101',
  display_name: 'Aarav Verma',
  avatar_url: 'https://example.com/aarav.jpg',
  created_at: '2026-12-01T10:00:00.000Z',
  updated_at: '2026-12-07T12:00:00.000Z',
};

function PathSpy({ label = 'page' }: { label?: string }) {
  const location = useLocation();
  return (
    <div data-testid={`path-${label}`}>
      {location.pathname}
      {location.search}
    </div>
  );
}

function renderAuthApp(initialEntries: (string | { pathname: string; state?: unknown })[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Navbar />
      <Routes>
        <Route path="/" element={<PathSpy label="home" />} />
        <Route path="/movie/:id" element={<PathSpy label="movie" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('Milestone 5 — Supabase Authentication, Profiles & Protected Routes', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    supabaseClientModule.resetSupabaseClient();
    useUIStore.setState({
      isCommandPaletteOpen: false,
      isMobileMenuOpen: false,
      preferredRegion: 'IN',
    });
    useAuthStore.setState({
      session: null,
      user: null,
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

  it('handles missing or placeholder Supabase config gracefully without throwing', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    supabaseClientModule.resetSupabaseClient();

    expect(supabaseClientModule.hasSupabaseConfig()).toBe(false);
    expect(supabaseClientModule.getSupabaseClient()).toBeNull();
    expect(supabaseClientModule.getSupabaseConfigStatus().configured).toBe(false);
    expect(supabaseClientModule.getSupabaseConfigStatus().message).toContain(
      'VITE_SUPABASE_URL'
    );

    vi.stubEnv('VITE_SUPABASE_URL', 'https://your-project-id.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'your_supabase_anon_key_here');
    supabaseClientModule.resetSupabaseClient();
    expect(supabaseClientModule.hasSupabaseConfig()).toBe(false);

    // Rejects supabase.com dashboard web URLs and sb_secret_ keys safely
    vi.stubEnv('VITE_SUPABASE_URL', 'https://supabase.com/dashboard/project/example/settings/api');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_test_key_123456');
    supabaseClientModule.resetSupabaseClient();
    expect(supabaseClientModule.hasSupabaseConfig()).toBe(false);
    expect(supabaseClientModule.getSupabaseClient()).toBeNull();
    expect(supabaseClientModule.getSupabaseConfigStatus().message).toContain(
      'Dashboard page URL'
    );

    vi.stubEnv('VITE_SUPABASE_URL', 'https://cinevault-test.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_secret_forbidden_key');
    supabaseClientModule.resetSupabaseClient();
    expect(supabaseClientModule.hasSupabaseConfig()).toBe(false);
    expect(supabaseClientModule.getSupabaseConfigStatus().message).toContain(
      'privileged secret key'
    );

    vi.stubEnv('VITE_SUPABASE_URL', 'https://cinevault-test.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_test_key_123456');
    supabaseClientModule.resetSupabaseClient();
    expect(supabaseClientModule.hasSupabaseConfig()).toBe(true);
    expect(supabaseClientModule.getSupabaseClient()).not.toBeNull();
  });

  it('validates auth fields and prevents unsafe external redirect targets', () => {
    expect(validateEmail('')).toBe('Email address is required.');
    expect(validateEmail('not-an-email')).toBe('Enter a valid email address.');
    expect(validateEmail('member@cinevault.dev')).toBeNull();

    expect(validatePassword('short', { requireStrength: true })).toContain('at least 8');
    expect(validatePassword('StrongPass123', { requireStrength: true })).toBeNull();

    expect(validateDisplayName('   ')).toBe('Display name is required.');
    expect(validateDisplayName('A'.repeat(81))).toContain('80 characters');
    expect(validateDisplayName('Devansh')).toBeNull();

    expect(validateAvatarUrl('')).toBeNull();
    expect(validateAvatarUrl('javascript:alert(1)')).toContain('http:// or https://');
    expect(validateAvatarUrl('https://cdn.example.com/avatar.png')).toBeNull();

    expect(getSafeRedirectPath({ from: { pathname: '/profile', search: '?tab=1' } })).toBe(
      '/profile?tab=1'
    );
    expect(getSafeRedirectPath({ from: 'https://evil.example' }, '/profile')).toBe('/profile');
    expect(getSafeRedirectPath({ from: '//evil.example' }, '/profile')).toBe('/profile');
  });

  it('validates SignUp form inputs, displays Supabase errors, and handles email confirmation flow', async () => {
    const signUpSpy = vi
      .spyOn(supabaseAuthService, 'signUpWithEmail')
      .mockRejectedValueOnce(new Error('User already registered'))
      .mockResolvedValueOnce({
        user: mockUser,
        session: null,
        needsEmailConfirmation: true,
      });

    renderAuthApp(['/signup']);

    // Submit empty form -> inline field validation errors
    fireEvent.click(screen.getByRole('button', { name: /CREATE ACCOUNT/i }));
    expect(screen.getByText(/Display name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument();
    expect(signUpSpy).not.toHaveBeenCalled();

    // Fill invalid confirmation password first
    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: 'Aarav Verma' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'aarav@cinevault.dev' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'CinemaVault123' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: 'DifferentPass' },
    });

    fireEvent.click(screen.getByRole('button', { name: /CREATE ACCOUNT/i }));
    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
    expect(signUpSpy).not.toHaveBeenCalled();

    // Fix confirmation -> first mock rejects -> surfaces error banner
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: 'CinemaVault123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /CREATE ACCOUNT/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/User already registered/i);

    // Retry -> confirmation-required signup succeeds cleanly
    fireEvent.click(screen.getByRole('button', { name: /CREATE ACCOUNT/i }));
    expect(await screen.findByText(/Confirm Your Email Address/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /GO TO SIGN IN/i })).toHaveAttribute(
      'href',
      '/login'
    );
  });

  it('redirects unauthenticated users from /profile to /login and preserves destination after login', async () => {
    vi.spyOn(supabaseAuthService, 'signInWithEmail').mockResolvedValueOnce({
      user: mockUser,
      session: mockSession,
    });
    vi.spyOn(supabaseProfilesService, 'fetchOwnProfile').mockResolvedValueOnce(mockProfile);

    renderAuthApp(['/profile']);

    // Redirected to Login page while unauthenticated
    expect(
      await screen.findByRole('heading', { level: 1, name: /Welcome Back/i })
    ).toBeInTheDocument();

    // Invalid empty submit shows accessible validation messages
    fireEvent.click(screen.getByRole('button', { name: /SIGN IN/i }));
    expect(screen.getByText(/Email address is required/i)).toBeInTheDocument();

    // Fill valid credentials and sign in -> returns automatically to /profile
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'aarav@cinevault.dev' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'CinemaVault123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /SIGN IN/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /Aarav Verma/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/AUTHENTICATED MEMBER/i)).toBeInTheDocument();
  });

  it('shows login error states and supports Password Reset request and password update flow', async () => {
    vi.spyOn(supabaseAuthService, 'signInWithEmail').mockRejectedValueOnce(
      new Error('Invalid login credentials')
    );
    const resetReqSpy = vi
      .spyOn(supabaseAuthService, 'requestPasswordReset')
      .mockResolvedValueOnce(undefined);
    const updatePwSpy = vi
      .spyOn(supabaseAuthService, 'updateUserPassword')
      .mockResolvedValueOnce(mockUser);

    renderAuthApp(['/login']);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'aarav@cinevault.dev' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'WrongPassword' },
    });
    fireEvent.click(screen.getByRole('button', { name: /SIGN IN/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Invalid login credentials/i);

    // Navigate to Forgot Password and dispatch reset email
    fireEvent.click(screen.getByRole('link', { name: /Forgot password\?/i }));
    expect(
      await screen.findByRole('heading', { level: 1, name: /Reset Your Password/i })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Account Email/i), {
      target: { value: 'aarav@cinevault.dev' },
    });
    fireEvent.click(screen.getByRole('button', { name: /SEND RESET INSTRUCTIONS/i }));

    expect(await screen.findByText(/Recovery Email Dispatched/i)).toBeInTheDocument();
    expect(resetReqSpy).toHaveBeenCalledWith('aarav@cinevault.dev');

    // Unmount first router cleanly before testing /reset-password route
    cleanup();
    useAuthStore.setState({
      user: mockUser,
      session: mockSession,
      isInitialized: true,
      isLoading: false,
      isPasswordRecovery: true,
    });

    renderAuthApp(['/reset-password']);
    fireEvent.change(screen.getByLabelText(/^New Password$/i), {
      target: { value: 'NewSecurePass99' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm New Password/i), {
      target: { value: 'NewSecurePass99' },
    });
    fireEvent.click(screen.getByRole('button', { name: /UPDATE PASSWORD/i }));

    expect(await screen.findByText(/Password Updated/i)).toBeInTheDocument();
    expect(updatePwSpy).toHaveBeenCalledWith('NewSecurePass99');
  });

  it('restores active session and profile on initialization, handles auth events, and logs out cleanly', async () => {
    const authCallbacks: ((event: AuthChangeEvent, session: Session | null) => void)[] = [];
    const unsubscribeMock = vi.fn();

    const mockSupabaseClient = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: mockSession },
          error: null,
        }),
        onAuthStateChange: vi.fn((cb: (event: AuthChangeEvent, session: Session | null) => void) => {
          authCallbacks.push(cb);
          return { data: { subscription: { unsubscribe: unsubscribeMock } } };
        }),
        signOut: vi.fn().mockResolvedValue({ error: null }),
      },
      from: vi.fn(),
    };

    vi.spyOn(supabaseClientModule, 'getSupabaseClient').mockReturnValue(
      mockSupabaseClient as unknown as ReturnType<typeof supabaseClientModule.getSupabaseClient>
    );
    vi.spyOn(supabaseProfilesService, 'fetchOwnProfile').mockResolvedValue(mockProfile);

    const cleanupInit = useAuthStore.getState().initialize();

    await waitFor(() => {
      const state = useAuthStore.getState();
      expect(state.isInitialized).toBe(true);
      expect(state.user?.id).toBe('user-uuid-101');
      expect(state.profile?.display_name).toBe('Aarav Verma');
    });

    // Render Navbar + Profile and sign out
    renderAuthApp(['/profile']);
    expect(
      await screen.findByRole('heading', { level: 1, name: /Aarav Verma/i })
    ).toBeInTheDocument();

    const [navbarSignOut] = screen.getAllByRole('button', { name: /^Sign out$/i });
    fireEvent.click(navbarSignOut);

    await waitFor(() => {
      expect(useAuthStore.getState().user).toBeNull();
      expect(useAuthStore.getState().profile).toBeNull();
    });
    expect(await screen.findByTestId('path-home')).toHaveTextContent('/');

    // Simulate PASSWORD_RECOVERY auth event & cleanup unsubscribe
    act(() => {
      authCallbacks[0]?.('PASSWORD_RECOVERY', mockSession);
    });
    expect(useAuthStore.getState().isPasswordRecovery).toBe(true);

    cleanupInit();
    expect(unsubscribeMock).toHaveBeenCalledTimes(1);
  });

  it('queries and updates only the authenticated user profile row with validation and RLS scoping', async () => {
    const singleMock = vi.fn().mockResolvedValue({
      data: { ...mockProfile, display_name: 'Aarav V.', avatar_url: null },
      error: null,
    });
    const selectAfterUpdateMock = vi.fn().mockReturnValue({ single: singleMock });
    const eqUpdateMock = vi.fn().mockReturnValue({ select: selectAfterUpdateMock });
    const updateMock = vi.fn().mockReturnValue({ eq: eqUpdateMock });

    const maybeSingleMock = vi.fn().mockResolvedValue({
      data: mockProfile,
      error: null,
    });
    const eqSelectMock = vi.fn().mockReturnValue({ maybeSingle: maybeSingleMock });
    const selectMock = vi.fn().mockReturnValue({ eq: eqSelectMock });

    const fromMock = vi.fn().mockReturnValue({
      select: selectMock,
      update: updateMock,
    });

    vi.spyOn(supabaseClientModule, 'getSupabaseClient').mockReturnValue({
      from: fromMock,
    } as unknown as ReturnType<typeof supabaseClientModule.getSupabaseClient>);

    const fetched = await supabaseProfilesService.fetchOwnProfile('user-uuid-101');
    expect(fromMock).toHaveBeenCalledWith('profiles');
    expect(eqSelectMock).toHaveBeenCalledWith('id', 'user-uuid-101');
    expect(fetched?.display_name).toBe('Aarav Verma');

    const updated = await supabaseProfilesService.updateOwnProfile('user-uuid-101', {
      display_name: '  Aarav V.  ',
      avatar_url: '   ',
    });

    expect(updateMock).toHaveBeenCalledWith({
      display_name: 'Aarav V.',
      avatar_url: null,
    });
    expect(eqUpdateMock).toHaveBeenCalledWith('id', 'user-uuid-101');
    expect(updated.display_name).toBe('Aarav V.');

    // Rejects invalid avatar protocol before hitting database
    await expect(
      supabaseProfilesService.updateOwnProfile('user-uuid-101', {
        display_name: 'Aarav',
        avatar_url: 'javascript:alert(1)',
      })
    ).rejects.toThrow(/http:\/\/ or https:\/\//i);
  });

  it('allows authenticated users to update their profile UI and renders mobile drawer auth links', async () => {
    vi.spyOn(supabaseProfilesService, 'updateOwnProfile').mockResolvedValueOnce({
      ...mockProfile,
      display_name: 'Aarav Cinema',
      avatar_url: 'https://example.com/new-avatar.jpg',
    });

    useAuthStore.setState({
      user: mockUser,
      session: mockSession,
      profile: mockProfile,
      isInitialized: true,
      isLoading: false,
    });

    renderAuthApp(['/profile']);

    const nameInput = await screen.findByLabelText(/Display Name/i);
    const avatarInput = screen.getByLabelText(/Avatar Image URL/i);

    fireEvent.change(nameInput, { target: { value: 'Aarav Cinema' } });
    fireEvent.change(avatarInput, {
      target: { value: 'https://example.com/new-avatar.jpg' },
    });
    fireEvent.click(screen.getByRole('button', { name: /SAVE PROFILE/i }));

    expect(
      await screen.findByText(/Profile updated cleanly via Supabase Row Level Security/i)
    ).toBeInTheDocument();

    // Open mobile drawer when signed in -> shows Profile & Sign Out options
    fireEvent.click(screen.getByRole('button', { name: /Toggle Navigation Menu/i }));
    expect(screen.getByRole('link', { name: /Aarav Cinema\s*Profile/i })).toBeInTheDocument();
  });
});
