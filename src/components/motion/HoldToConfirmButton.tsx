import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface HoldToConfirmButtonProps {
  onConfirm: () => void | Promise<void>;
  label: string;
  holdingLabel?: string;
  completedLabel?: string;
  holdDurationMs?: number;
  disabled?: boolean;
  isProcessing?: boolean;
  ariaLabel?: string;
  className?: string;
  icon?: React.ReactNode;
}

/**
 * Hold-to-confirm destructive action button with a smooth progressive fill bar
 * and accessible keyboard (hold Enter/Space) + pointer support.
 */
export default function HoldToConfirmButton({
  onConfirm,
  label,
  holdingLabel = 'Keep holding...',
  completedLabel = 'Confirmed',
  holdDurationMs = 750,
  disabled = false,
  isProcessing = false,
  ariaLabel,
  className = '',
  icon,
}: HoldToConfirmButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);
  const onConfirmRef = useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const stopHolding = useCallback((resetProgress = true) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startTimeRef.current = null;
    setIsHolding(false);
    if (resetProgress) {
      setProgress(0);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const beginHold = useCallback(() => {
    if (disabled || isProcessing || isHolding) return;
    triggeredRef.current = false;
    setIsConfirmed(false);
    setIsHolding(true);

    const effectiveDuration = prefersReducedMotion ? 220 : holdDurationMs;
    startTimeRef.current = performance.now();

    const step = () => {
      if (startTimeRef.current === null) return;
      const elapsed = Math.max(0, performance.now() - startTimeRef.current);
      const ratio = Math.min(1, elapsed / effectiveDuration);
      setProgress(ratio);

      if (ratio >= 1) {
        triggeredRef.current = true;
        stopHolding(false);
        setIsConfirmed(true);
        void Promise.resolve(onConfirmRef.current()).finally(() => {
          setTimeout(() => {
            setIsConfirmed(false);
            setProgress(0);
          }, 300);
        });
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [disabled, holdDurationMs, isHolding, isProcessing, prefersReducedMotion, stopHolding]);

  const cancelHold = useCallback(() => {
    if (!triggeredRef.current) {
      stopHolding(true);
    }
  }, [stopHolding]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
      event.preventDefault();
      beginHold();
    }
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      cancelHold();
    }
  };

  const displayText = isProcessing
    ? holdingLabel
    : isConfirmed
      ? completedLabel
      : isHolding
        ? holdingLabel
        : label;

  return (
    <motion.button
      type="button"
      disabled={disabled || isProcessing}
      aria-label={ariaLabel || `${label} (press and hold to confirm)`}
      onPointerDown={beginHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      className={`relative overflow-hidden select-none inline-flex items-center justify-center gap-1.5 rounded-lg border border-cv-danger/45 bg-cv-danger/10 text-cv-danger-text text-xs font-semibold px-3 py-1.5 transition-colors hover:bg-cv-danger/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-cv-danger disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      data-holding={isHolding ? 'true' : 'false'}
      data-progress={Math.round(progress * 100)}
    >
      {/* Progressive Fill Track */}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-cv-danger/35 origin-left pointer-events-none transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {icon}
        <span>{displayText}</span>
      </span>
    </motion.button>
  );
}
