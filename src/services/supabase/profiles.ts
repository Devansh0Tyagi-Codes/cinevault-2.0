import { validateAvatarUrl, validateDisplayName } from '@/lib/auth-validation';
import { ProfileUpdatePayload, UserProfile } from '@/types/auth';
import { getSupabaseClient, SupabaseNotConfiguredError } from './client';

export const PROFILE_SELECT_FIELDS = 'id, display_name, avatar_url, created_at, updated_at';

/**
 * Fetches the authenticated user's own row from `public.profiles` (enforced by RLS).
 */
export async function fetchOwnProfile(userId: string): Promise<UserProfile | null> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const { data, error } = await client
    .from('profiles')
    .select(PROFILE_SELECT_FIELDS)
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Unable to load your profile.');
  }

  return (data as UserProfile | null) ?? null;
}

/**
 * Updates only the authenticated user's editable profile fields (`display_name`, `avatar_url`).
 * Row ownership (`id = auth.uid()`) is strictly enforced by database RLS policies.
 */
export async function updateOwnProfile(
  userId: string,
  payload: ProfileUpdatePayload
): Promise<UserProfile> {
  const client = getSupabaseClient();
  if (!client) {
    throw new SupabaseNotConfiguredError();
  }

  const nameError = validateDisplayName(payload.display_name);
  if (nameError) {
    throw new Error(nameError);
  }

  const rawAvatar = typeof payload.avatar_url === 'string' ? payload.avatar_url : '';
  const avatarError = validateAvatarUrl(rawAvatar);
  if (avatarError) {
    throw new Error(avatarError);
  }

  const sanitizedPayload = {
    display_name: payload.display_name.trim(),
    avatar_url: rawAvatar.trim() ? rawAvatar.trim() : null,
  };

  const { data, error } = await client
    .from('profiles')
    .update(sanitizedPayload)
    .eq('id', userId)
    .select(PROFILE_SELECT_FIELDS)
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Unable to update your profile.');
  }

  return data as UserProfile;
}
