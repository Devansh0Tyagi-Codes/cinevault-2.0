export const MIN_PASSWORD_LENGTH = 8;
export const MAX_DISPLAY_NAME_LENGTH = 80;
export const MAX_AVATAR_URL_LENGTH = 2048;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validatePassword(
  password: string,
  options: { requireStrength?: boolean } = {}
): string | null {
  if (!password) {
    return 'Password is required.';
  }
  if (options.requireStrength && password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}

export function validatePasswordConfirmation(
  password: string,
  confirmPassword: string
): string | null {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}

export function validateDisplayName(displayName: string): string | null {
  const trimmed = displayName.trim();
  if (!trimmed) {
    return 'Display name is required.';
  }
  if (trimmed.length > MAX_DISPLAY_NAME_LENGTH) {
    return `Display name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer.`;
  }
  return null;
}

export function validateAvatarUrl(avatarUrl: string): string | null {
  const trimmed = avatarUrl.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.length > MAX_AVATAR_URL_LENGTH) {
    return `Avatar URL must be ${MAX_AVATAR_URL_LENGTH} characters or fewer.`;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Avatar URL must use http:// or https://.';
    }
    return null;
  } catch {
    return 'Enter a valid http:// or https:// image URL.';
  }
}

/**
 * Safely validates redirect targets preserved via router state (`from`) so
 * external/protocol-relative URLs can never trigger an open redirect.
 */
export function getSafeRedirectPath(state: unknown, fallback = '/profile'): string {
  if (!state || typeof state !== 'object') return fallback;

  const maybeFrom = (state as { from?: unknown }).from;
  let candidate: string | null = null;

  if (typeof maybeFrom === 'string') {
    candidate = maybeFrom;
  } else if (maybeFrom && typeof maybeFrom === 'object') {
    const loc = maybeFrom as { pathname?: unknown; search?: unknown; hash?: unknown };
    if (typeof loc.pathname === 'string') {
      const search = typeof loc.search === 'string' ? loc.search : '';
      const hash = typeof loc.hash === 'string' ? loc.hash : '';
      candidate = `${loc.pathname}${search}${hash}`;
    }
  }

  if (!candidate || !candidate.startsWith('/') || candidate.startsWith('//')) {
    return fallback;
  }

  return candidate;
}
