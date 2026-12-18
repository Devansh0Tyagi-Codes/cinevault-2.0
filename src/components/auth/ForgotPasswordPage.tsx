import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import { validateEmail } from '@/lib/auth-validation';
import { useAuthStore } from '@/stores/auth-store';

export default function ForgotPasswordPage() {
  const { sendPasswordReset, authError, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();
    setSubmitError(null);

    const validationErr = validateEmail(email);
    if (validationErr) {
      setEmailError(validationErr);
      return;
    }

    setEmailError(null);
    setIsSubmitting(true);

    try {
      await sendPasswordReset(email);
      setSentEmail(email.trim());
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send password reset instructions.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedError = submitError || authError;

  return (
    <AuthLayout
      kicker="PASSWORD RECOVERY"
      title="Reset Your Password"
      subtitle="Enter your account email and we will send a secure password recovery link."
      footer={
        <span>
          Remembered your password?{' '}
          <Link
            to="/login"
            className="font-semibold text-cv-accent hover:text-cv-accent-hover underline underline-offset-2"
          >
            Back to Sign In
          </Link>
        </span>
      }
    >
      {sentEmail ? (
        <div className="space-y-4 text-center py-2" role="status">
          <div className="inline-flex items-center justify-center h-11 w-11 rounded-full bg-cv-success/15 border border-cv-success/35 text-cv-success-text">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-editorial text-lg font-medium text-cv-text">
              Recovery Email Dispatched
            </h2>
            <p className="text-xs font-sans text-cv-text-secondary leading-relaxed">
              If an account exists for{' '}
              <strong className="text-cv-text">{sentEmail}</strong>, check your inbox for
              instructions to choose a new password.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-bold tracking-wider uppercase transition-colors"
          >
            RETURN TO SIGN IN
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
              htmlFor="forgot-email"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-cv-accent"
            >
              Account Email
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'forgot-email-error' : undefined}
              className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-surface focus:bg-cv-card border border-cv-border focus:border-cv-accent rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
            />
            {emailError && (
              <p id="forgot-email-error" className="text-xs font-sans text-cv-danger-text">
                {emailError}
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
                <span>SENDING RESET LINK...</span>
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                <span>SEND RESET INSTRUCTIONS</span>
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
