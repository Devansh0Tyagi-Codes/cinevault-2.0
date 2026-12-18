import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export interface SkeletonHandoffProps {
  isLoading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  contentKey?: string;
  className?: string;
}

/**
 * Skeleton handoff micro-interaction: cross-fades placeholder skeletons into
 * hydrated content with subtle blur-to-crisp settle without delaying DOM mounting.
 */
export default function SkeletonHandoff({
  isLoading,
  skeleton,
  children,
  contentKey = 'hydrated',
  className = '',
}: SkeletonHandoffProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{isLoading ? skeleton : children}</div>;
  }

  return (
    <div className={`relative ${className}`}>
      <AnimatePresence initial={false}>
        {isLoading ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16, ease: 'easeOut' } }}
          >
            {skeleton}
          </motion.div>
        ) : (
          <motion.div
            key={contentKey}
            initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
