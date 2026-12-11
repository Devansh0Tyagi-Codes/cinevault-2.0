import { create } from 'zustand';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import {
  formatAuthError,
  getCurrentSession,
  requestPasswordReset,
  signInWithEmail,
  signOutSession,
  signUpWithEmail,
  updateUserPassword,
} from '@/services/supabase/auth';
import { getSupabaseClient, hasSupabaseConfig } from '@/services/supabase/client';
import { fetchOwnProfile, updateOwnProfile } from '@/services/supabase/profiles';
import {
  ProfileUpdatePayload,
  SignInPayload,
  SignUpPayload,
  UserProfile,
} from '@/types/auth';

export interface AuthState {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isConfigured: boolean;
  isInitialized: boolean;
  isLoading: boolean;
  isPasswordRecovery: boolean;
  authError: string | null;
  profileError: string | null;

  initialize: () => () => void;
  signUp: (payload: SignUpPayload) => Promise<{ needsEmailConfirmation: boolean }>;
  signIn: (payload: SignInPayload) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  completePasswordReset: (newPassword: string) => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
  saveProfile: (payload: ProfileUpdatePayload) => Promise<UserProfile>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  isConfigured: hasSupabaseConfig(),
  isInitialized: false,
  isLoading: hasSupabaseConfig(),
  isPasswordRecovery: false,
  authError: null,
  profileError: null,

  initialize: () => {
    const client = getSupabaseClient();

    if (!client) {
      set({
        isConfigured: false,
        isInitialized: true,
        isLoading: false,
        session: null,
        user: null,
        profile: null,
        authError: null,
      });
      return () => {};
    }

    let isDisposed = false;
    set({ isConfigured: true, isLoading: true });

    const syncProfile = async (userId: string | undefined) => {
      if (!userId) {
        if (!isDisposed) {
          set({ profile: null, profileError: null });
        }
        return;
      }

      try {
        const nextProfile = await fetchOwnProfile(userId);
        if (!isDisposed) {
          set({ profile: nextProfile, profileError: null });
        }
      } catch (err) {
        if (!isDisposed) {
          set({
            profileError: formatAuthError(err, 'Unable to load member profile.'),
          });
        }
      }
    };

    const { data: authListener } = client.auth.onAuthStateChange(
      (event: AuthChangeEvent, nextSession: Session | null) => {
        if (isDisposed) return;

        const nextUser = nextSession?.user ?? null;
        set((state) => ({
          session: nextSession,
          user: nextUser,
          isInitialized: true,
          isLoading: false,
          isPasswordRecovery:
            event === 'PASSWORD_RECOVERY'
              ? true
              : event === 'SIGNED_OUT' || event === 'USER_UPDATED'
                ? false
                : state.isPasswordRecovery,
        }));

        if (event === 'SIGNED_OUT') {
          set({ profile: null, profileError: null });
        } else if (nextUser) {
          void syncProfile(nextUser.id);
        }
      }
    );

    void (async () => {
      try {
        const initialSession = await getCurrentSession();
        if (isDisposed) return;

        const initialUser = initialSession?.user ?? null;
        set({
          session: initialSession,
          user: initialUser,
          isInitialized: true,
          isLoading: false,
          authError: null,
        });

        if (initialUser) {
          await syncProfile(initialUser.id);
        }
      } catch (err) {
        if (!isDisposed) {
          set({
            session: null,
            user: null,
            profile: null,
            isInitialized: true,
            isLoading: false,
            authError: formatAuthError(err, 'Unable to restore previous session.'),
          });
        }
      }
    })();

    return () => {
      isDisposed = true;
      authListener.subscription.unsubscribe();
    };
  },

  signUp: async (payload) => {
    set({ authError: null });
    try {
      const result = await signUpWithEmail(payload);
      set({
        session: result.session,
        user: result.session ? result.user : null,
      });

      if (result.session && result.user) {
        await get().refreshProfile();
      }
      return { needsEmailConfirmation: result.needsEmailConfirmation };
    } catch (err) {
      const message = formatAuthError(err, 'Unable to create your account.');
      set({ authError: message });
      throw new Error(message);
    }
  },

  signIn: async (payload) => {
    set({ authError: null });
    try {
      const result = await signInWithEmail(payload);
      set({
        session: result.session,
        user: result.user,
      });

      if (result.user) {
        await get().refreshProfile();
      }
    } catch (err) {
      const message = formatAuthError(err, 'Unable to sign in.');
      set({ authError: message });
      throw new Error(message);
    }
  },

  signOut: async () => {
    set({ authError: null });
    try {
      await signOutSession();
      set({
        session: null,
        user: null,
        profile: null,
        profileError: null,
        isPasswordRecovery: false,
      });
    } catch (err) {
      const message = formatAuthError(err, 'Unable to sign out.');
      set({ authError: message });
      throw new Error(message);
    }
  },

  sendPasswordReset: async (email) => {
    set({ authError: null });
    try {
      await requestPasswordReset(email);
    } catch (err) {
      const message = formatAuthError(err, 'Unable to send password reset email.');
      set({ authError: message });
      throw new Error(message);
    }
  },

  completePasswordReset: async (newPassword) => {
    set({ authError: null });
    try {
      const updatedUser = await updateUserPassword(newPassword);
      set((state) => ({
        user: updatedUser ?? state.user,
        isPasswordRecovery: false,
      }));
    } catch (err) {
      const message = formatAuthError(err, 'Unable to update password.');
      set({ authError: message });
      throw new Error(message);
    }
  },

  refreshProfile: async () => {
    const activeUser = get().user;
    if (!activeUser) {
      set({ profile: null, profileError: null });
      return null;
    }

    try {
      const profile = await fetchOwnProfile(activeUser.id);
      set({ profile, profileError: null });
      return profile;
    } catch (err) {
      const message = formatAuthError(err, 'Unable to fetch profile details.');
      set({ profileError: message });
      return null;
    }
  },

  saveProfile: async (payload) => {
    const activeUser = get().user;
    if (!activeUser) {
      throw new Error('You must be signed in to update your profile.');
    }

    set({ profileError: null });
    try {
      const updated = await updateOwnProfile(activeUser.id, payload);
      set({ profile: updated, profileError: null });
      return updated;
    } catch (err) {
      const message = formatAuthError(err, 'Unable to save profile updates.');
      set({ profileError: message });
      throw new Error(message);
    }
  },

  clearError: () => set({ authError: null, profileError: null }),
}));
