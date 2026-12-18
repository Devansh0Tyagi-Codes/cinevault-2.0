import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import {
  getSafeRedirectPath,
  validateEmail,
  validatePassword,
} from '@/lib/auth-validation';
import { useAuthStore } from '@/stores/auth-store';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isInitialized, signIn, authError, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = getSafeRedirectPath(location.state, '/profile');

  if (isInitialized && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const noticeMessage =
    location.state &&
    typeof location.state === 'object' &&
    'notice' in location.state &&
    typeof (location.state as { notice?: unknown }).notice === 'string'
      ? (location.state as { notice: string }).notice
      : null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();
    setSubmitError(null);

    const nextErrors: { email?: string; password?: string } = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;

    const passwordErr = validatePassword(password);
    if (passwordErr) nextErrors.password = passwordErr;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await signIn({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedError = submitError || authError;

  return (
    <AuthLayout
      kicker="MEMBER SIGN IN"
      title="Welcome Back"
      subtitle="Sign in with your CineVault email and password to access your member profile."
      footer={
        <span>
          New to CineVault 2.0?{' '}
          <Link
            to="/signup"
            state={location.state}
            className="font-semibold text-cv-accent hover:text-cv-accent-hover underline underline-offset-2"
          >
            Create an account
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {noticeMessage && (
          <div
            role="status"
            className="rounded-xl bg-cv-success/12 border border-cv-success/35 px-3.5 py-2.5 text-xs font-sans text-cv-success-text"
          >
            {noticeMessage}
          </div>
        )}

        {displayedError && (
          <div
            role="alert"
            className="rounded-xl bg-cv-danger/12 border border-cv-danger/35 p-3 flex items-start space-x-2 text-xs text-cv-danger-text"
          >
            <AlertCircle className="h-4 w-4 text-cv-danger shrink-0 mt-0.5" />
            <span>{displayedError}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-accent"
          >
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
            className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-surface focus:bg-cv-card border border-cv-border focus:border-cv-accent rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
          />
          {fieldErrors.email && (
            <p id="login-email-error" className="text-xs font-sans text-cv-danger-text">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-accent"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-sans font-medium text-cv-accent hover:text-cv-accent-hover underline underline-offset-2"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="Enter your password"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              className="w-full pl-3.5 pr-10 py-2.5 text-sm font-sans bg-cv-surface focus:bg-cv-card border border-cv-border focus:border-cv-accent rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-cv-text-muted hover:text-cv-text rounded"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p id="login-password-error" className="text-xs font-sans text-cv-danger-text">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover disabled:opacity-60 text-cv-btn-primary-text font-sans text-xs font-bold tracking-wider uppercase transition-colors shadow-cv-subtle cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>SIGNING IN...</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              <span>SIGN IN</span>
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
