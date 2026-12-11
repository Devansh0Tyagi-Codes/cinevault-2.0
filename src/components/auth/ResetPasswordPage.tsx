import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import {
  MIN_PASSWORD_LENGTH,
  validatePassword,
  validatePasswordConfirmation,
} from '@/lib/auth-validation';
import { useAuthStore } from '@/stores/auth-store';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const {
    user,
    session,
    isInitialized,
    isLoading,
    completePasswordReset,
    authError,
    clearError,
  } = useAuthStore();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);

  const hasActiveSession = Boolean(user || session);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();
    setSubmitError(null);

    const nextErrors: { password?: string; confirmPassword?: string } = {};
    const passwordErr = validatePassword(password, { requireStrength: true });
    if (passwordErr) nextErrors.password = passwordErr;

    const confirmErr = validatePasswordConfirmation(password, confirmPassword);
    if (confirmErr) nextErrors.confirmPassword = confirmErr;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await completePasswordReset(password);
      setIsUpdated(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedError = submitError || authError;

  return (
    <AuthLayout
      kicker="UPDATE CREDENTIALS"
      title="Choose a New Password"
      subtitle="Set a strong password for your CineVault 2.0 account."
      footer={
        <span>
          <Link
            to="/login"
            className="font-semibold text-[#304957] hover:text-[#20343F] underline underline-offset-2"
          >
            Back to Sign In
          </Link>
        </span>
      }
    >
      {!isInitialized || isLoading ? (
        <div
          className="py-8 flex items-center justify-center space-x-2 text-xs font-mono text-[#686868]"
          role="status"
        >
          <Loader2 className="h-4 w-4 animate-spin text-[#304957]" />
          <span>VERIFYING RECOVERY SESSION...</span>
        </div>
      ) : isUpdated ? (
        <div className="space-y-4 text-center py-2" role="status">
          <div className="inline-flex items-center justify-center h-11 w-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-[#202020]">
              Password Updated
            </h2>
            <p className="text-xs font-sans text-[#686868] leading-relaxed">
              Your account password has been updated securely.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/profile', { replace: true })}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#304957] hover:bg-[#20343F] text-white font-display text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
          >
            CONTINUE TO PROFILE
          </button>
        </div>
      ) : !hasActiveSession ? (
        <div className="space-y-4 text-center py-2">
          <div
            role="alert"
            className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs font-sans text-red-800 text-left"
          >
            No active password recovery session was detected. Recovery links expire after a
            short window or single use.
          </div>
          <Link
            to="/forgot-password"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#304957] hover:bg-[#20343F] text-white font-display text-xs font-bold tracking-wider uppercase transition-colors"
          >
            REQUEST A NEW RESET LINK
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {displayedError && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 p-3 flex items-start space-x-2 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <span>{displayedError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="reset-password"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-[#304957]"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="reset-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                placeholder={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'reset-password-error' : undefined}
                className="w-full pl-3.5 pr-10 py-2.5 text-sm font-sans bg-[#F8F8F6] focus:bg-white border border-[#DEDFDC] focus:border-[#304957] rounded-lg text-[#202020] placeholder:text-[#929292] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#686868] hover:text-[#202020] rounded"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="reset-password-error" className="text-xs font-sans text-red-600">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reset-confirm-password"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-[#304957]"
            >
              Confirm New Password
            </label>
            <input
              id="reset-confirm-password"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              placeholder="Re-enter your new password"
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword ? 'reset-confirm-error' : undefined
              }
              className="w-full px-3.5 py-2.5 text-sm font-sans bg-[#F8F8F6] focus:bg-white border border-[#DEDFDC] focus:border-[#304957] rounded-lg text-[#202020] placeholder:text-[#929292] focus:outline-none transition-colors"
            />
            {fieldErrors.confirmPassword && (
              <p id="reset-confirm-error" className="text-xs font-sans text-red-600">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-[#304957] hover:bg-[#20343F] disabled:opacity-60 text-white font-display text-xs font-bold tracking-wider uppercase transition-colors shadow-subtle cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>UPDATING PASSWORD...</span>
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                <span>UPDATE PASSWORD</span>
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
