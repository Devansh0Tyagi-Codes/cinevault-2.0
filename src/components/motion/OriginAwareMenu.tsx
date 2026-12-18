import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export type MenuOrigin = 'top-right' | 'top-left' | 'top' | 'bottom-right';

export interface OriginAwareMenuProps {
  open: boolean;
  origin?: MenuOrigin;
  children: React.ReactNode;
  className?: string;
  id?: string;
  role?: string;
  ariaLabel?: string;
  instantUnmount?: boolean;
}

const ORIGIN_MAP: Record<MenuOrigin, string> = {
  'top-right': 'top right',
  'top-left': 'top left',
  top: 'top center',
  'bottom-right': 'bottom right',
};

/**
 * Origin-aware spring popover/drawer container that scales from the anchor trigger corner.
 */
export default function OriginAwareMenu({
  open,
  origin = 'top-right',
  children,
  className = '',
  id,
  role,
  ariaLabel,
  instantUnmount = false,
}: OriginAwareMenuProps) {
  const prefersReducedMotion = useReducedMotion();
  const transformOrigin = ORIGIN_MAP[origin];
  const initialY = origin === 'bottom-right' ? 6 : -6;

  if (instantUnmount) {
    if (!open) return null;
    return (
      <motion.div
        id={id}
        role={role}
        aria-label={ariaLabel}
        style={{ transformOrigin }}
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.92, y: initialY }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.6 }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id={id}
          role={role}
          aria-label={ariaLabel}
          style={{ transformOrigin }}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.92, y: initialY }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.05 } }
              : { opacity: 0, scale: 0.94, y: initialY, transition: { duration: 0.1, ease: 'easeIn' } }
          }
          transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.6 }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
