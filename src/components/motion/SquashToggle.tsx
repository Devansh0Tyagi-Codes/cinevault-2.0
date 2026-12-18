import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface SquashToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
  id?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  checkedIcon?: React.ReactNode;
  uncheckedIcon?: React.ReactNode;
  className?: string;
}

/**
 * Toggle squash micro-interaction: an accessible switch whose thumb
 * stretches horizontally and squashes vertically during state transitions.
 */
export default function SquashToggle({
  checked,
  onChange,
  ariaLabel,
  id,
  disabled = false,
  size = 'md',
  checkedIcon,
  uncheckedIcon,
  className = '',
}: SquashToggleProps) {
  const prefersReducedMotion = useReducedMotion();
  const [pulseCount, setPulseCount] = useState(0);

  const isCompact = size === 'sm';
  const trackDimensions = isCompact ? 'w-10 h-6' : 'w-12 h-7';
  const thumbDimensions = isCompact ? 'w-4 h-4' : 'w-5 h-5';
  const thumbTravelX = isCompact ? 16 : 20;

  const handleToggle = () => {
    if (disabled) return;
    setPulseCount((prev) => prev + 1);
    onChange(!checked);
  };

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={handleToggle}
      data-checked={checked ? 'true' : 'false'}
      className={`relative inline-flex items-center shrink-0 rounded-full p-1 border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cv-canvas disabled:opacity-50 disabled:cursor-not-allowed ${
        checked
          ? 'bg-cv-accent border-cv-accent/80'
          : 'bg-cv-surface border-cv-border-strong hover:border-cv-accent/60'
      } ${trackDimensions} ${className}`}
    >
      <motion.span
        key={pulseCount > 0 && !prefersReducedMotion ? `pulse-${checked}` : 'steady'}
        aria-hidden="true"
        initial={false}
        animate={
          prefersReducedMotion
            ? { x: checked ? thumbTravelX : 0 }
            : {
                x: checked ? thumbTravelX : 0,
                scaleX: pulseCount > 0 ? [1, 1.35, 0.9, 1] : 1,
                scaleY: pulseCount > 0 ? [1, 0.78, 1.08, 1] : 1,
              }
        }
        transition={{
          x: { type: 'spring', stiffness: 460, damping: 28 },
          scaleX: { duration: 0.34, times: [0, 0.32, 0.72, 1], ease: 'easeOut' },
          scaleY: { duration: 0.34, times: [0, 0.32, 0.72, 1], ease: 'easeOut' },
        }}
        className={`flex items-center justify-center rounded-full shadow-sm ${thumbDimensions} ${
          checked
            ? 'bg-cv-accent-ink text-cv-accent'
            : 'bg-cv-card text-cv-text border border-cv-border/60'
        }`}
      >
        {checked ? checkedIcon : uncheckedIcon}
      </motion.span>
    </button>
  );
}
