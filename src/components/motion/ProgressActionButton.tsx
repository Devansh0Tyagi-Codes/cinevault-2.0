import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';

export type ActionButtonStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ProgressActionButtonProps {
  status: ActionButtonStatus;
  idleLabel: string;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  idleIcon?: React.ReactNode;
  successIcon?: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  className?: string;
}

/**
 * Button-to-progress morphing CTA: smoothly transitions from idle action copy
 * into an animated progress fill state and verified completion badge.
 */
export default function ProgressActionButton({
  status,
  idleLabel,
  loadingLabel = 'Saving...',
  successLabel = 'Saved',
  errorLabel,
  idleIcon,
  successIcon,
  type = 'button',
  disabled = false,
  onClick,
  ariaLabel,
  variant = 'primary',
  className = '',
}: ProgressActionButtonProps) {
  const prefersReducedMotion = useReducedMotion();

  const variantStyles =
    variant === 'primary'
      ? 'bg-cv-btn-primary text-cv-btn-primary-text border-transparent hover:bg-cv-btn-primary-hover'
      : variant === 'secondary'
        ? 'bg-cv-surface text-cv-text border-cv-border hover:bg-cv-surface-hover hover:border-cv-border-strong'
        : 'bg-transparent text-cv-text border-cv-border-strong hover:bg-cv-surface/70';

  const label =
    status === 'loading'
      ? loadingLabel
      : status === 'success'
        ? successLabel
        : status === 'error' && errorLabel
          ? errorLabel
          : idleLabel;

  return (
    <motion.button
      type={type}
      disabled={disabled || status === 'loading'}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-busy={status === 'loading'}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent disabled:opacity-60 disabled:cursor-not-allowed ${
        status === 'success'
          ? 'bg-cv-success text-white border-cv-success'
          : variantStyles
      } ${className}`}
      data-action-status={status}
    >
      {/* Subtle indeterminate sweep while loading */}
      {status === 'loading' && !prefersReducedMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="relative z-10 inline-flex items-center gap-2"
        >
          {status === 'loading' ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : status === 'success' ? (
            successIcon ?? <Check className="w-4 h-4" aria-hidden="true" />
          ) : (
            idleIcon
          )}
          <span>{label}</span>
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
