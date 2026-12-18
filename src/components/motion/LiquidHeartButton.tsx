import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';

const DROPLET_ANGLES = [0, 60, 120, 180, 240, 300];

export interface LiquidHeartButtonProps {
  active: boolean;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
  title?: string;
  disabled?: boolean;
  showLabel?: string;
  size?: 'sm' | 'md';
  variant?: 'icon' | 'pill';
  className?: string;
}

/**
 * Liquid heart favorite button: delivers an elastic liquid bounce, expanding ring,
 * and droplet sparks when activating Favorite status.
 */
export default function LiquidHeartButton({
  active,
  onClick,
  ariaLabel,
  title,
  disabled = false,
  showLabel,
  size = 'sm',
  variant = 'icon',
  className = '',
}: LiquidHeartButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [burstKey, setBurstKey] = useState(0);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!active) {
      setBurstKey((prev) => prev + 1);
    }
    onClick(event);
  };

  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-4 h-4';

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      aria-pressed={active}
      data-active={active ? 'true' : 'false'}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
      className={`relative overflow-visible inline-flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cv-heart disabled:opacity-60 disabled:cursor-not-allowed ${
        variant === 'icon'
          ? 'p-1.5 rounded-full backdrop-blur-md border'
          : 'px-4 py-2.5 rounded-xl text-sm font-medium border'
      } ${
        active
          ? 'bg-cv-heart text-white border-cv-heart shadow-sm'
          : 'bg-cv-surface/85 text-cv-text border-cv-border-strong hover:border-cv-heart/60 hover:text-cv-heart'
      } ${className}`}
    >
      {/* Liquid ripple + droplet sparks on activation */}
      {!prefersReducedMotion && burstKey > 0 && active && (
        <AnimatePresence>
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
          >
            <motion.span
              initial={{ scale: 0.5, opacity: 0.75 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.48, ease: 'easeOut' }}
              className="absolute w-5 h-5 rounded-full border-2 border-cv-heart"
            />
            {DROPLET_ANGLES.map((angle) => {
              const rad = (angle * Math.PI) / 180;
              const targetX = Math.cos(rad) * 18;
              const targetY = Math.sin(rad) * 18;
              return (
                <motion.span
                  key={angle}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: targetX, y: targetY, scale: 0.15, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-1.5 h-1.5 rounded-full bg-cv-heart"
                />
              );
            })}
          </span>
        </AnimatePresence>
      )}

      <motion.span
        key={active ? `active-${burstKey}` : 'inactive'}
        animate={
          prefersReducedMotion || !active
            ? { scale: 1 }
            : { scale: [1, 1.42, 0.84, 1.12, 1] }
        }
        transition={{ duration: 0.42, times: [0, 0.25, 0.55, 0.8, 1], ease: 'easeOut' }}
        className="inline-flex items-center justify-center"
      >
        <Heart className={`${iconSize} ${active ? 'fill-current' : ''}`} aria-hidden="true" />
      </motion.span>
      {showLabel && <span>{showLabel}</span>}
    </motion.button>
  );
}
