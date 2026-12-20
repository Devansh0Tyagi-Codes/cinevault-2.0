import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Heart,
  Loader2,
  LogOut,
  RotateCcw,
  Save,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { validateAvatarUrl, validateDisplayName } from '@/lib/auth-validation';
import { useFavorites, useWatchlist } from '@/hooks/useVault';
import { useAuthStore } from '@/stores/auth-store';
import { ProgressActionButton, type ActionButtonStatus } from '@/components/motion';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, profileError, saveProfile, refreshProfile, signOut } =
    useAuthStore();
  const watchlistQuery = useWatchlist();
  const favoritesQuery = useFavorites();

  const savedDisplayName =
    profile?.display_name ??
    (typeof user?.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name
      : '') ??
    '';
  const savedAvatarUrl = profile?.avatar_url ?? '';

  const [displayName, setDisplayName] = useState(savedDisplayName);
  const [avatarUrl, setAvatarUrl] = useState(savedAvatarUrl);
  const [brokenAvatar, setBrokenAvatar] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    displayName?: string;
    avatarUrl?: string;
  }>({});
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [buttonStatus, setButtonStatus] = useState<ActionButtonStatus>('idle');
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    setDisplayName(savedDisplayName);
    setAvatarUrl(savedAvatarUrl);
    setBrokenAvatar(false);
  }, [savedAvatarUrl, savedDisplayName]);

  useEffect(() => {
    if (buttonStatus !== 'success') return;
    const timer = window.setTimeout(() => setButtonStatus('idle'), 2000);
    return () => window.clearTimeout(timer);
  }, [buttonStatus]);

  const hasUnsavedChanges =
    displayName !== savedDisplayName || avatarUrl !== savedAvatarUrl;

  const handleCancelEdit = () => {
    setDisplayName(savedDisplayName);
    setAvatarUrl(savedAvatarUrl);
    setBrokenAvatar(false);
    setFieldErrors({});
    setSaveError(null);
    setSaveMessage(null);
    setButtonStatus('idle');
  };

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
    setButtonStatus('loading');

    try {
      await saveProfile({
        display_name: displayName,
        avatar_url: avatarUrl.trim() ? avatarUrl.trim() : null,
      });
      setSaveMessage('Profile updated cleanly via Supabase Row Level Security.');
      setButtonStatus('success');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save profile updates.');
      setButtonStatus('error');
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
      className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-cv-canvas text-cv-text min-h-[calc(100vh-4rem)] transition-colors duration-300"
      aria-labelledby="profile-page-title"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-xs font-mono font-bold text-cv-text-secondary hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring rounded px-1 py-0.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>BACK TO DISCOVERY</span>
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border-strong text-xs font-mono font-bold text-cv-text transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSigningOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5 text-cv-text-secondary" />
            )}
            <span>{isSigningOut ? 'SIGNING OUT...' : 'SIGN OUT'}</span>
          </button>
        </div>

        <div className="bg-cv-card border border-cv-border rounded-2xl shadow-cv-card overflow-hidden text-cv-text">
          {/* Profile Header */}
          <div className="p-6 sm:p-8 border-b border-cv-border flex flex-col sm:flex-row sm:items-center gap-5 bg-cv-surface/40">
            <div className="h-16 w-16 rounded-2xl overflow-hidden bg-cv-surface border border-cv-border-strong flex items-center justify-center text-white font-sans text-2xl font-bold shrink-0 shadow-cv-subtle">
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
              <div className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
                <ShieldCheck className="h-3 w-3" />
                <span>AUTHENTICATED MEMBER</span>
              </div>
              <h1
                id="profile-page-title"
                className="font-sans text-2xl font-bold tracking-tight text-cv-text truncate"
              >
                {resolvedName}
              </h1>
              <p className="text-xs font-mono text-cv-text-muted truncate">{user?.email}</p>
            </div>
          </div>

          {/* Profile Form Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {profileError && (
              <div
                role="alert"
                className="rounded-xl bg-cv-danger/10 border border-cv-danger/35 p-3.5 flex items-center justify-between gap-3 text-xs text-cv-danger-text"
              >
                <div className="flex items-start space-x-2">
                  <AlertCircle className="h-4 w-4 text-cv-danger shrink-0 mt-0.5" />
                  <span>{profileError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshProfile()}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-cv-surface border border-cv-border-strong font-mono font-bold text-[11px] text-cv-text hover:bg-cv-surface-hover shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>RETRY</span>
                </button>
              </div>
            )}

            {saveError && (
              <div
                role="alert"
                className="rounded-xl bg-cv-danger/12 border border-cv-danger/35 p-3 flex items-start space-x-2 text-xs text-cv-danger-text"
              >
                <AlertCircle className="h-4 w-4 text-cv-danger shrink-0 mt-0.5" />
                <span>{saveError}</span>
              </div>
            )}

            {saveMessage && (
              <div
                role="status"
                className="rounded-xl bg-cv-success/12 border border-cv-success/35 p-3 flex items-center space-x-2 text-xs text-cv-success-text"
              >
                <CheckCircle2 className="h-4 w-4 text-cv-success shrink-0" />
                <span>{saveMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-display-name"
                  className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-text-secondary"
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
                    if (saveMessage) setSaveMessage(null);
                    if (buttonStatus !== 'idle') setButtonStatus('idle');
                    if (fieldErrors.displayName) {
                      setFieldErrors((prev) => ({ ...prev, displayName: undefined }));
                    }
                  }}
                  placeholder="Enter your display name"
                  aria-invalid={Boolean(fieldErrors.displayName)}
                  aria-describedby={
                    fieldErrors.displayName ? 'profile-name-error' : undefined
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-canvas focus:bg-cv-card border border-cv-border-strong focus:border-cv-ring rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
                />
                {fieldErrors.displayName && (
                  <p id="profile-name-error" className="text-xs font-sans text-cv-danger-text">
                    {fieldErrors.displayName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-avatar-url"
                  className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-text-secondary"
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
                    if (saveMessage) setSaveMessage(null);
                    if (buttonStatus !== 'idle') setButtonStatus('idle');
                    if (fieldErrors.avatarUrl) {
                      setFieldErrors((prev) => ({ ...prev, avatarUrl: undefined }));
                    }
                  }}
                  placeholder="https://example.com/avatar.jpg"
                  aria-invalid={Boolean(fieldErrors.avatarUrl)}
                  aria-describedby={
                    fieldErrors.avatarUrl ? 'profile-avatar-error' : undefined
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-canvas focus:bg-cv-card border border-cv-border-strong focus:border-cv-ring rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
                />
                {fieldErrors.avatarUrl && (
                  <p id="profile-avatar-error" className="text-xs font-sans text-cv-danger-text">
                    {fieldErrors.avatarUrl}
                  </p>
                )}
                {!fieldErrors.avatarUrl && brokenAvatar && avatarUrl.trim() && (
                  <p className="text-xs font-mono text-cv-text-muted">
                    Avatar image preview could not be loaded; verify the public image URL before saving.
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <ProgressActionButton
                    type="submit"
                    status={buttonStatus}
                    idleLabel="SAVE PROFILE"
                    loadingLabel="SAVING PROFILE..."
                    successLabel="PROFILE SAVED"
                    idleIcon={<Save className="h-4 w-4" />}
                    disabled={isSaving}
                    className="font-sans text-xs font-bold tracking-wider uppercase px-5 py-2.5"
                  />

                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={!hasUnsavedChanges || isSaving}
                    className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover disabled:opacity-50 border border-cv-border text-cv-text-secondary font-sans text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>CANCEL</span>
                  </button>

                  {hasUnsavedChanges && (
                    <span className="text-[11px] font-mono font-semibold text-cv-cobalt">
                      Unsaved changes
                    </span>
                  )}
                </div>

                <Link
                  to="/reset-password"
                  className="text-xs font-mono font-bold text-cv-cobalt hover:text-blue-400 underline underline-offset-2"
                >
                  Update Password
                </Link>
              </div>
            </form>

            {/* Personal Vault Shortcuts */}
            <div className="pt-5 border-t border-cv-border grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Link
                to="/watchlist"
                className="flex items-center justify-between p-4 rounded-xl bg-cv-surface/50 hover:bg-cv-surface border border-cv-border hover:border-cv-cobalt/50 transition-colors group"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-9 w-9 rounded-lg bg-cv-cobalt/15 border border-cv-cobalt/35 text-cv-cobalt flex items-center justify-center shrink-0">
                    <Bookmark className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-sans text-sm font-bold text-cv-text group-hover:text-white">
                      My Watchlist
                    </p>
                    <p className="text-[11px] font-mono text-cv-text-muted">
                      Queued movies & series
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-cv-card border border-cv-border text-xs font-mono font-bold text-cv-text">
                  {watchlistQuery.isLoading ? '...' : watchlistQuery.items.length}
                </span>
              </Link>

              <Link
                to="/favorites"
                className="flex items-center justify-between p-4 rounded-xl bg-cv-surface/50 hover:bg-cv-surface border border-cv-border hover:border-cv-heart/60 transition-colors group"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-9 w-9 rounded-lg bg-cv-heart/15 border border-cv-heart/35 text-cv-heart flex items-center justify-center shrink-0">
                    <Heart className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-sans text-sm font-bold text-cv-text group-hover:text-cv-heart">
                      My Favorites
                    </p>
                    <p className="text-[11px] font-mono text-cv-text-muted">
                      Curated standout titles
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-cv-card border border-cv-border text-xs font-mono font-bold text-cv-text">
                  {favoritesQuery.isLoading ? '...' : favoritesQuery.items.length}
                </span>
              </Link>
            </div>

            {/* Account Metadata */}
            <div className="pt-5 border-t border-cv-border grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-cv-text-muted">
              <div className="rounded-xl bg-cv-surface/50 border border-cv-border p-3 space-y-1">
                <span className="flex items-center space-x-1.5 font-bold text-cv-text-secondary">
                  <UserIcon className="h-3.5 w-3.5" />
                  <span>ACCOUNT ID</span>
                </span>
                <p className="truncate text-[11px] text-cv-text-muted">{user?.id}</p>
              </div>
              <div className="rounded-xl bg-cv-surface/50 border border-cv-border p-3 space-y-1">
                <span className="font-bold text-cv-text-secondary block">PROFILE RECORD</span>
                <p className="text-[11px] text-cv-text-muted">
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
