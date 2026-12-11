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
            className="font-semibold text-[#304957] hover:text-[#20343F] underline underline-offset-2"
          >
            Back to Sign In
          </Link>
        </span>
      }
    >
      {sentEmail ? (
        <div className="space-y-4 text-center py-2" role="status">
          <div className="inline-flex items-center justify-center h-11 w-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-[#202020]">
              Recovery Email Dispatched
            </h2>
            <p className="text-xs font-sans text-[#686868] leading-relaxed">
              If an account exists for{' '}
              <strong className="text-[#202020]">{sentEmail}</strong>, check your inbox for
              instructions to choose a new password.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#304957] hover:bg-[#20343F] text-white font-display text-xs font-bold tracking-wider uppercase transition-colors"
          >
            RETURN TO SIGN IN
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
              htmlFor="forgot-email"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-[#304957]"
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
              className="w-full px-3.5 py-2.5 text-sm font-sans bg-[#F8F8F6] focus:bg-white border border-[#DEDFDC] focus:border-[#304957] rounded-lg text-[#202020] placeholder:text-[#929292] focus:outline-none transition-colors"
            />
            {emailError && (
              <p id="forgot-email-error" className="text-xs font-sans text-red-600">
                {emailError}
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
