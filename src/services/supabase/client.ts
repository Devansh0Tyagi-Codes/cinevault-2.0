import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export class SupabaseNotConfiguredError extends Error {
  constructor(
    message = 'Supabase authentication is not configured. Copy .env.example to .env.local and add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  ) {
    super(message);
    this.name = 'SupabaseNotConfiguredError';
  }
}

const PLACEHOLDER_URL = 'https://your-project-id.supabase.co';
const PLACEHOLDER_KEY = 'your_supabase_anon_key_here';

let cachedClient: SupabaseClient | null = null;
let cachedEnvSignature: string | null = null;

function readEnvCredentials(): { url: string; anonKey: string } {
  const url =
    typeof import.meta.env.VITE_SUPABASE_URL === 'string'
      ? import.meta.env.VITE_SUPABASE_URL.trim()
      : '';
  const anonKey =
    typeof import.meta.env.VITE_SUPABASE_ANON_KEY === 'string'
      ? import.meta.env.VITE_SUPABASE_ANON_KEY.trim()
      : '';

  return { url, anonKey };
}

function diagnoseSupabaseConfig(): {
  configured: boolean;
  message: string | null;
} {
  const { url, anonKey } = readEnvCredentials();

  if (!url || url === PLACEHOLDER_URL || !anonKey || anonKey === PLACEHOLDER_KEY) {
    return {
      configured: false,
      message:
        'Supabase client credentials (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not configured in .env.local. Public discovery remains available; live sign-in requires a connected Supabase project.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return {
      configured: false,
      message:
        'VITE_SUPABASE_URL is not a valid URL. Set it in .env.local to your Supabase Project API URL (https://<project-ref>.supabase.co).',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      configured: false,
      message:
        'VITE_SUPABASE_URL must use https:// (or http:// for local Supabase CLI).',
    };
  }

  if (
    parsed.hostname === 'supabase.com' ||
    parsed.hostname === 'www.supabase.com' ||
    parsed.pathname.startsWith('/dashboard')
  ) {
    return {
      configured: false,
      message:
        'VITE_SUPABASE_URL appears to be a Supabase Dashboard page URL rather than your Project API URL. Copy the Project URL (https://<project-ref>.supabase.co) from Project Settings -> Data API into .env.local.',
    };
  }

  if (anonKey.startsWith('sb_secret_')) {
    return {
      configured: false,
      message:
        'VITE_SUPABASE_ANON_KEY appears to contain a privileged secret key. Replace it with your public anon / sb_publishable_ key from Supabase Project Settings -> API Keys.',
    };
  }

  return { configured: true, message: null };
}

/**
 * Returns whether valid public Supabase credentials are present in `VITE_SUPABASE_*`.
 * Never uses or expects service-role / privileged keys in frontend code.
 */
export function hasSupabaseConfig(): boolean {
  return diagnoseSupabaseConfig().configured;
}

export function getSupabaseConfigStatus(): {
  configured: boolean;
  message: string | null;
} {
  return diagnoseSupabaseConfig();
}

/**
 * Lazily returns a singleton browser Supabase client configured for persistent sessions,
 * or `null` when Supabase env variables are absent/placeholder/invalid.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!diagnoseSupabaseConfig().configured) {
    cachedClient = null;
    cachedEnvSignature = null;
    return null;
  }

  const { url, anonKey } = readEnvCredentials();
  const signature = `${url}::${anonKey}`;
  if (cachedClient && cachedEnvSignature === signature) {
    return cachedClient;
  }

  cachedClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  cachedEnvSignature = signature;

  return cachedClient;
}

/**
 * Clears the cached client instance (intended strictly for test isolation).
 */
export function resetSupabaseClient(): void {
  cachedClient = null;
  cachedEnvSignature = null;
}
