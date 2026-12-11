import type { Session, User } from '@supabase/supabase-js';
import {
  validateDisplayName,
  validateEmail,
  validatePassword,
} from '@/lib/auth-validation';
import { SignInPayload, SignUpPayload } from '@/types/auth';
import { getSupabaseClient, SupabaseNotConfiguredError } from './client';

export interface SignUpResult {
  user: User | null;
  session: Session | null;
  needsEmailConfirmation: boolean;
}

export interface SignInResult {
  user: User | null;
  session: Session | null;
}

export function formatAuthError(error: unknown, fallback = 'Authentication request failed.'): string {
  if (error instanceof SupabaseNotConfiguredError) {
    return error.message;
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof (error as { message?: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message;
  }
  return fallback;
}

export async function getCurrentSession(): Promise<Session | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client.auth.getSession();
  if (error) {
    throw new Error(formatAuthError(error, 'Unable to restore authentication session.'));
  }
  return data.session ?? null;
}

export async function signUpWithEmail(payload: SignUpPayload): Promise<SignUpResult> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const nameError = validateDisplayName(payload.displayName);
  if (nameError) throw new Error(nameError);

  const emailError = validateEmail(payload.email);
  if (emailError) throw new Error(emailError);

  const passwordError = validatePassword(payload.password, { requireStrength: true });
  if (passwordError) throw new Error(passwordError);

  const { data, error } = await client.auth.signUp({
    email: payload.email.trim(),
    password: payload.password,
    options: {
      data: {
        display_name: payload.displayName.trim(),
      },
    },
  });

  if (error) {
    throw new Error(formatAuthError(error, 'Unable to create your account.'));
  }

  return {
    user: data.user ?? null,
    session: data.session ?? null,
    needsEmailConfirmation: Boolean(data.user && !data.session),
  };
}

export async function signInWithEmail(payload: SignInPayload): Promise<SignInResult> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const emailError = validateEmail(payload.email);
  if (emailError) throw new Error(emailError);

  const passwordError = validatePassword(payload.password);
  if (passwordError) throw new Error(passwordError);

  const { data, error } = await client.auth.signInWithPassword({
    email: payload.email.trim(),
    password: payload.password,
  });

  if (error) {
    throw new Error(formatAuthError(error, 'Invalid email or password.'));
  }

  return {
    user: data.user ?? null,
    session: data.session ?? null,
  };
}

export async function signOutSession(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  const { error } = await client.auth.signOut();
  if (error) {
    throw new Error(formatAuthError(error, 'Unable to sign out cleanly.'));
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const emailError = validateEmail(email);
  if (emailError) throw new Error(emailError);

  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;

  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });

  if (error) {
    throw new Error(formatAuthError(error, 'Unable to send password reset instructions.'));
  }
}

export async function updateUserPassword(newPassword: string): Promise<User | null> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const passwordError = validatePassword(newPassword, { requireStrength: true });
  if (passwordError) throw new Error(passwordError);

  const { data, error } = await client.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw new Error(formatAuthError(error, 'Unable to update password.'));
  }

  return data.user ?? null;
}
