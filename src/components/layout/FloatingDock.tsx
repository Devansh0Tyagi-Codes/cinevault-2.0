import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Compass,
  Search,
  Sparkles,
  Bookmark,
  Heart,
  User as UserIcon,
} from 'lucide-react';
import { useUIStore } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { getPlatformShortcut } from '@/lib/platform';

interface DockItemConfig {
  id: string;
  label: string;
  shortcut?: string;
  icon: typeof Compass;
  to?: string;
  onClick?: () => void;
  isActive?: boolean;
}

/**
 * FloatingDock — 21st.dev-inspired macOS studio navigation dock for fast jump
 * navigation across discovery, command palette search, and personal vault routes.
 */
export default function FloatingDock() {
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const toggleCommandPalette = useUIStore((state) => state.toggleCommandPalette);
  const user = useAuthStore((state) => state.user);
  const shortcut = getPlatformShortcut();

  const items: DockItemConfig[] = [
    {
      id: 'discover',
      label: 'Discover',
      to: '/',
      icon: Compass,
      isActive: location.pathname === '/' && location.hash === '',
    },
    {
      id: 'search',
      label: 'Search',
      shortcut,
      icon: Search,
      onClick: toggleCommandPalette,
    },
    {
      id: 'verdicts',
      label: 'Verdicts',
      to: '/#verdicts',
      icon: Sparkles,
      isActive: location.hash === '#verdicts',
    },
    {
      id: 'watchlist',
      label: 'Watchlist',
      to: user ? '/watchlist' : '/login',
      icon: Bookmark,
      isActive: location.pathname === '/watchlist',
    },
    {
      id: 'favorites',
      label: 'Favorites',
      to: user ? '/favorites' : '/login',
      icon: Heart,
      isActive: location.pathname === '/favorites',
    },
    {
      id: 'profile',
      label: user ? 'Profile' : 'Sign In',
      to: user ? '/profile' : '/login',
      icon: UserIcon,
      isActive: location.pathname === '/profile' || location.pathname === '/login',
    },
  ];

  return (
    <div
      className="hidden lg:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
      aria-label="Quick navigation dock"
    >
      <nav
        aria-label="Quick studio dock"
        className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-cv-border-strong bg-cv-card-elevated/92 backdrop-blur-xl px-2 py-1.5 shadow-cv-elevated"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isHovered = hoveredId === item.id;
          const inner = (
            <motion.span
              whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 460, damping: 26 }}
              className={`relative flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                item.isActive
                  ? 'bg-cv-surface-hover text-cv-text border border-cv-border-strong'
                  : 'text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  item.id === 'favorites' && item.isActive ? 'text-cv-heart' : ''
                }`}
              />
              {item.isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 h-0.5 w-3 rounded-full bg-cv-cobalt"
                />
              )}
              {isHovered && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-cv-border-strong bg-cv-card-elevated px-2 py-1 text-[10px] font-sans font-medium text-cv-text shadow-cv-subtle flex items-center gap-1.5"
                >
                  <span>{item.label}</span>
                  {item.shortcut && (
                    <span className="font-mono text-[9px] text-cv-text-muted">
                      {item.shortcut}
                    </span>
                  )}
                </span>
              )}
            </motion.span>
          );

          return item.to ? (
            <Link
              key={item.id}
              to={item.to}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              aria-label={item.label}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring rounded-xl"
            >
              {inner}
            </Link>
          ) : (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              aria-label={item.label}
              className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring rounded-xl"
            >
              {inner}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
