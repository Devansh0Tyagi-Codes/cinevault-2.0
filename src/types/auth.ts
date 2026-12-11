export interface UserProfile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileUpdatePayload {
  display_name: string;
  avatar_url?: string | null;
}

export interface SignUpPayload {
  email: string;
  password: string;
  displayName: string;
}

export interface SignInPayload {
  email: string;
  password: string;
}
