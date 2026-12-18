import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface GlidingTabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export interface GlidingTabGroupProps<T extends string> {
  options: GlidingTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  size?: 'sm' | 'md';
  variant?: 'surface' | 'card';
  mode?: 'group' | 'tabs';
  className?: string;
}

/**
 * Tap pill glide segmented control backed by Framer Motion layoutId
 * so switching segments smoothly glides an active spring capsule behind the active label.
 */
export default function GlidingTabGroup<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  size = 'md',
  variant = 'surface',
  mode = 'group',
  className = '',
}: GlidingTabGroupProps<T>) {
  const prefersReducedMotion = useReducedMotion();

  const sizeClasses =
    size === 'sm' ? 'px-3 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs';
  const trackBg =
    variant === 'card'
      ? 'bg-cv-card border border-cv-border'
      : 'bg-cv-surface border border-cv-border';
  const isTablist = mode === 'tabs';

  return (
    <div
      role={isTablist ? 'tablist' : 'group'}
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl p-1 ${trackBg} ${className}`}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        const ariaState = isTablist
          ? { 'aria-selected': isActive }
          : { 'aria-pressed': isActive };

        return (
          <button
            key={option.value}
            type="button"
            role={isTablist ? 'tab' : undefined}
            {...ariaState}
            onClick={() => onChange(option.value)}
            className={`relative inline-flex items-center gap-1.5 rounded-lg font-medium tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent ${sizeClasses} ${
              isActive
                ? 'text-cv-btn-primary-text'
                : 'text-cv-text-secondary hover:text-cv-text'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={prefersReducedMotion ? undefined : layoutId}
                transition={{
                  type: 'spring',
                  stiffness: 430,
                  damping: 34,
                  mass: 0.7,
                }}
                aria-hidden="true"
                className="absolute inset-0 rounded-lg bg-cv-btn-primary shadow-sm"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {option.icon}
              <span>{option.label}</span>
              {typeof option.count === 'number' && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-cv-btn-primary-text/15 text-cv-btn-primary-text'
                      : 'bg-cv-canvas/50 text-cv-text-muted'
                  }`}
                >
                  {option.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
