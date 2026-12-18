import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import {
  getSafeRedirectPath,
  MIN_PASSWORD_LENGTH,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
} from '@/lib/auth-validation';
import { useAuthStore } from '@/stores/auth-store';

interface SignUpErrors {
  displayName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function SignUpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isInitialized, signUp, authError, clearError } = useAuthStore();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<SignUpErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  const redirectTo = getSafeRedirectPath(location.state, '/profile');

  if (isInitialized && user && !confirmationEmail) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();
    setSubmitError(null);

    const nextErrors: SignUpErrors = {};
    const nameErr = validateDisplayName(displayName);
    if (nameErr) nextErrors.displayName = nameErr;

    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;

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
      const result = await signUp({ displayName, email, password });
      if (result.needsEmailConfirmation) {
        setConfirmationEmail(email.trim());
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedError = submitError || authError;

  return (
    <AuthLayout
      kicker="NEW MEMBER REGISTRATION"
      title="Create Your Account"
      subtitle="Register with email and password to provision your personal CineVault profile."
      footer={
        <span>
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-cv-accent hover:text-cv-accent-hover underline underline-offset-2"
          >
            Sign in
          </Link>
        </span>
      }
    >
      {confirmationEmail ? (
        <div className="space-y-4 text-center py-2" role="status">
          <div className="inline-flex items-center justify-center h-11 w-11 rounded-full bg-cv-success/15 border border-cv-success/35 text-cv-success-text">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-editorial text-lg font-medium text-cv-text">
              Confirm Your Email Address
            </h2>
            <p className="text-xs font-sans text-cv-text-secondary leading-relaxed">
              We sent a verification link to{' '}
              <strong className="text-cv-text">{confirmationEmail}</strong>. Confirm your
              inbox link, then return here to sign in.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-bold tracking-wider uppercase transition-colors"
          >
            GO TO SIGN IN
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
              htmlFor="signup-display-name"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-accent"
            >
              Display Name
            </label>
            <input
              id="signup-display-name"
              name="displayName"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (fieldErrors.displayName) {
                  setFieldErrors((prev) => ({ ...prev, displayName: undefined }));
                }
              }}
              placeholder="e.g. Aarav Verma"
              aria-invalid={Boolean(fieldErrors.displayName)}
              aria-describedby={fieldErrors.displayName ? 'signup-name-error' : undefined}
              className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-surface focus:bg-cv-card border border-cv-border focus:border-cv-accent rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
            />
            {fieldErrors.displayName && (
              <p id="signup-name-error" className="text-xs font-sans text-cv-danger-text">
                {fieldErrors.displayName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="signup-email"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-accent"
            >
              Email Address
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
              className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-surface focus:bg-cv-card border border-cv-border focus:border-cv-accent rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
            />
            {fieldErrors.email && (
              <p id="signup-email-error" className="text-xs font-sans text-cv-danger-text">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="signup-password"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-accent"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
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
                aria-describedby={fieldErrors.password ? 'signup-password-error' : undefined}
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
              <p id="signup-password-error" className="text-xs font-sans text-cv-danger-text">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="signup-confirm-password"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-accent"
            >
              Confirm Password
            </label>
            <input
              id="signup-confirm-password"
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
              placeholder="Re-enter your password"
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword ? 'signup-confirm-error' : undefined
              }
              className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-surface focus:bg-cv-card border border-cv-border focus:border-cv-accent rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
            />
            {fieldErrors.confirmPassword && (
              <p id="signup-confirm-error" className="text-xs font-sans text-cv-danger-text">
                {fieldErrors.confirmPassword}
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
                <span>CREATING ACCOUNT...</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <span>CREATE ACCOUNT</span>
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
