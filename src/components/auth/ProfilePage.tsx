import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  LogOut,
  RotateCcw,
  Save,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { validateAvatarUrl, validateDisplayName } from '@/lib/auth-validation';
import { useAuthStore } from '@/stores/auth-store';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, profileError, saveProfile, refreshProfile, signOut } =
    useAuthStore();

  const initialName =
    profile?.display_name ??
    (typeof user?.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name
      : '') ??
    '';

  const [displayName, setDisplayName] = useState(initialName);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? '');
  const [brokenAvatar, setBrokenAvatar] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    displayName?: string;
    avatarUrl?: string;
  }>({});
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name);
      setAvatarUrl(profile.avatar_url ?? '');
      setBrokenAvatar(false);
    }
  }, [profile]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    const nextErrors: { displayName?: string; avatarUrl?: string } = {};
    const nameErr = validateDisplayName(displayName);
    if (nameErr) nextErrors.displayName = nameErr;

    const urlErr = validateAvatarUrl(avatarUrl);
    if (urlErr) nextErrors.avatarUrl = urlErr;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      await saveProfile({
        display_name: displayName,
        avatar_url: avatarUrl.trim() ? avatarUrl.trim() : null,
      });
      setSaveMessage('Profile updated cleanly via Supabase Row Level Security.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save profile updates.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      navigate('/', { replace: true });
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to sign out cleanly.');
    } finally {
      setIsSigningOut(false);
    }
  };

  const resolvedName =
    displayName.trim() || profile?.display_name || user?.email || 'Cinema Member';
  const avatarInitial = resolvedName.charAt(0).toUpperCase();
  const activeAvatarSrc =
    !brokenAvatar && avatarUrl.trim() && !validateAvatarUrl(avatarUrl)
      ? avatarUrl.trim()
      : null;

  return (
    <section
      className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-minimal-canvas"
      aria-labelledby="profile-page-title"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-xs font-mono font-bold text-[#E1E9ED] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded px-1 py-0.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>BACK TO DISCOVERY</span>
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-xs font-mono font-bold text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSigningOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>{isSigningOut ? 'SIGNING OUT...' : 'SIGN OUT'}</span>
          </button>
        </div>

        <div className="bg-white border border-[#DEDFDC] rounded-2xl shadow-card overflow-hidden text-[#202020]">
          {/* Profile Header */}
          <div className="p-6 sm:p-8 border-b border-[#EBEBE8] flex flex-col sm:flex-row sm:items-center gap-5 bg-[#F8F8F6]">
            <div className="h-16 w-16 rounded-2xl overflow-hidden bg-[#304957] border border-[#DEDFDC] flex items-center justify-center text-white font-display text-2xl font-bold shrink-0 shadow-subtle">
              {activeAvatarSrc ? (
                <img
                  src={activeAvatarSrc}
                  alt={`${resolvedName} avatar`}
                  onError={() => setBrokenAvatar(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{avatarInitial}</span>
              )}
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                <ShieldCheck className="h-3 w-3" />
                <span>AUTHENTICATED MEMBER</span>
              </div>
              <h1
                id="profile-page-title"
                className="font-display text-2xl font-extrabold text-[#202020] truncate"
              >
                {resolvedName}
              </h1>
              <p className="text-xs font-mono text-[#686868] truncate">{user?.email}</p>
            </div>
          </div>

          {/* Profile Form Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {profileError && (
              <div
                role="alert"
                className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-center justify-between gap-3 text-xs text-amber-950"
              >
                <div className="flex items-start space-x-2">
                  <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{profileError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshProfile()}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-white border border-amber-300 font-mono font-bold text-[11px] text-[#304957] hover:bg-[#F4F4F1] shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>RETRY</span>
                </button>
              </div>
            )}

            {saveError && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 border border-red-200 p-3 flex items-start space-x-2 text-xs text-red-800"
              >
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <span>{saveError}</span>
              </div>
            )}

            {saveMessage && (
              <div
                role="status"
                className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 flex items-center space-x-2 text-xs text-emerald-900"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{saveMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-display-name"
                  className="block text-xs font-mono font-bold uppercase tracking-wider text-[#304957]"
                >
                  Display Name
                </label>
                <input
                  id="profile-display-name"
                  name="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (fieldErrors.displayName) {
                      setFieldErrors((prev) => ({ ...prev, displayName: undefined }));
                    }
                  }}
                  placeholder="Enter your display name"
                  aria-invalid={Boolean(fieldErrors.displayName)}
                  aria-describedby={
                    fieldErrors.displayName ? 'profile-name-error' : undefined
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-sans bg-[#F8F8F6] focus:bg-white border border-[#DEDFDC] focus:border-[#304957] rounded-lg text-[#202020] placeholder:text-[#929292] focus:outline-none transition-colors"
                />
                {fieldErrors.displayName && (
                  <p id="profile-name-error" className="text-xs font-sans text-red-600">
                    {fieldErrors.displayName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-avatar-url"
                  className="block text-xs font-mono font-bold uppercase tracking-wider text-[#304957]"
                >
                  Avatar Image URL (Optional)
                </label>
                <input
                  id="profile-avatar-url"
                  name="avatarUrl"
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => {
                    setAvatarUrl(e.target.value);
                    setBrokenAvatar(false);
                    if (fieldErrors.avatarUrl) {
                      setFieldErrors((prev) => ({ ...prev, avatarUrl: undefined }));
                    }
                  }}
                  placeholder="https://example.com/avatar.jpg"
                  aria-invalid={Boolean(fieldErrors.avatarUrl)}
                  aria-describedby={
                    fieldErrors.avatarUrl ? 'profile-avatar-error' : undefined
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-sans bg-[#F8F8F6] focus:bg-white border border-[#DEDFDC] focus:border-[#304957] rounded-lg text-[#202020] placeholder:text-[#929292] focus:outline-none transition-colors"
                />
                {fieldErrors.avatarUrl && (
                  <p id="profile-avatar-error" className="text-xs font-sans text-red-600">
                    {fieldErrors.avatarUrl}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-[#304957] hover:bg-[#20343F] disabled:opacity-60 text-white font-display text-xs font-bold tracking-wider uppercase transition-colors shadow-subtle cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>SAVING PROFILE...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>SAVE PROFILE</span>
                    </>
                  )}
                </button>

                <Link
                  to="/reset-password"
                  className="text-xs font-mono font-bold text-[#304957] hover:text-[#20343F] underline underline-offset-2"
                >
                  Update Password
                </Link>
              </div>
            </form>

            {/* Account Metadata */}
            <div className="pt-5 border-t border-[#EBEBE8] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-[#686868]">
              <div className="rounded-lg bg-[#F8F8F6] border border-[#EBEBE8] p-3 space-y-1">
                <span className="flex items-center space-x-1.5 font-bold text-[#304957]">
                  <UserIcon className="h-3.5 w-3.5" />
                  <span>ACCOUNT ID</span>
                </span>
                <p className="truncate text-[11px]">{user?.id}</p>
              </div>
              <div className="rounded-lg bg-[#F8F8F6] border border-[#EBEBE8] p-3 space-y-1">
                <span className="font-bold text-[#304957] block">PROFILE RECORD</span>
                <p className="text-[11px]">
                  {profile?.updated_at
                    ? `Updated ${new Date(profile.updated_at).toLocaleDateString()}`
                    : 'Backed by Supabase RLS (public.profiles)'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
