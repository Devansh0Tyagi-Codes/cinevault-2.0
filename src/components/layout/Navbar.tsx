import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  Globe2,
  Menu,
  X,
  Bookmark,
  Heart,
  LogIn,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useUIStore } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { getPlatformShortcut } from '@/lib/platform';
import { OriginAwareMenu } from '@/components/motion';

const NAV_LINKS = [
  { to: '/#featured', label: 'Spotlight' },
  { to: '/#trending', label: 'Trending' },
  { to: '/#genres', label: 'Genres' },
  { to: '/#series', label: 'Series' },
  { to: '/#calendar', label: 'Calendar' },
  { to: '/#verdicts', label: 'Verdicts' },
];

const SUPPORTED_REGIONS = [
  { code: 'IN', label: 'India' },
  { code: 'US', label: 'United States' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'JP', label: 'Japan' },
  { code: 'KR', label: 'South Korea' },
  { code: 'AU', label: 'Australia' },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRegionMenuOpen, setIsRegionMenuOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [isSearchHovered, setIsSearchHovered] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

  const activeNav =
    location.pathname !== '/'
      ? null
      : location.hash
        ? `/${location.hash}`
        : '/#featured';
  const highlightedNav = hoveredNav ?? activeNav;

  const {
    preferredRegion,
    setPreferredRegion,
    isCommandPaletteOpen,
    toggleCommandPalette,
  } = useUIStore();
  const {
    user,
    profile,
    isInitialized,
    isLoading: isAuthLoading,
    signOut,
  } = useAuthStore();
  const shortcut = getPlatformShortcut();

  const memberDisplayName =
    profile?.display_name ||
    (typeof user?.user_metadata?.display_name === 'string' &&
      user.user_metadata.display_name) ||
    user?.email?.split('@')[0] ||
    'Profile';

  const memberInitial = memberDisplayName.charAt(0).toUpperCase();

  useEffect(() => {
    if (!isRegionMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (regionRef.current && !regionRef.current.contains(event.target as Node)) {
        setIsRegionMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsRegionMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isRegionMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleDrawerEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleDrawerEscape);
    return () => window.removeEventListener('keydown', handleDrawerEscape);
  }, [isMobileMenuOpen]);

  const handleSignOut = async () => {
    setIsMobileMenuOpen(false);
    try {
      await signOut();
      navigate('/', { replace: true });
    } catch {
      // Auth store captures sign-out error state cleanly if network fails
    }
  };

  return (
    <header className="sticky top-0 z-40 transform-gpu relative bg-[#09090B]/92 backdrop-blur-xl border-b border-white/[0.07]">
      {/* Subtle Obsidian -> Cobalt -> Crimson Studio Atmospheric Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(50%_180%_at_58%_0%,rgba(37,99,235,0.16),transparent_65%),radial-gradient(42%_180%_at_94%_0%,rgba(220,38,38,0.28),transparent_65%)]" />
      </div>

      {/* Minimal Editorial Header Bar */}
      <nav
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[68px] flex items-center justify-between gap-4"
        aria-label="Main Navigation"
      >
        {/* Left: Clean Typographic Wordmark */}
        <Link
          to="/"
          className="inline-flex items-baseline gap-1.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-md shrink-0"
        >
          <span className="font-display text-[19px] sm:text-[20px] font-bold tracking-[-0.03em] text-white group-hover:text-white/90 transition-colors">
            CINEVAULT
          </span>
          <span className="font-sans text-[11px] font-semibold text-white/45 tracking-tight tabular-nums">
            2.0
          </span>
        </Link>

        {/* Center: Airy Borderless Navigation Links with Gliding Active Underbar */}
        <div
          onMouseLeave={() => setHoveredNav(null)}
          className="hidden lg:flex items-center gap-6 xl:gap-9 text-[13px] font-sans whitespace-nowrap"
        >
          {NAV_LINKS.map((item) => {
            const isHighlighted = highlightedNav === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => setHoveredNav(item.to)}
                className={`relative py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm ${
                  isHighlighted
                    ? 'text-white font-medium'
                    : 'text-zinc-400 hover:text-zinc-200 font-normal'
                }`}
              >
                <span>{item.label}</span>
                {isHighlighted && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : 'navbar-active-underline'}
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    aria-hidden="true"
                    className="absolute bottom-0.5 left-0 w-4 h-[1.5px] rounded-full bg-white"
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right: Minimal Utility Icons + Primary Rounded Pill CTA */}
        <div className="hidden md:flex items-center gap-2 shrink-0 whitespace-nowrap">
          {/* Expandable Subtle Search Trigger */}
          <motion.button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              setIsRegionMenuOpen(false);
              toggleCommandPalette();
            }}
            onMouseEnter={() => setIsSearchHovered(true)}
            onMouseLeave={() => setIsSearchHovered(false)}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    width: isSearchHovered || isCommandPaletteOpen ? 184 : 152,
                  }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] hover:border-white/[0.18] text-zinc-400 hover:text-white text-xs font-sans transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap shrink-0 overflow-hidden"
            aria-label="Open Omni-Search Command Palette"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Search className="h-3.5 w-3.5 text-zinc-500 group-hover:text-white transition-colors shrink-0" />
              <span className="truncate">Search...</span>
            </span>
            <kbd className="hidden xl:inline-flex px-1.5 py-0.5 text-[10px] font-mono font-medium bg-white/[0.06] rounded text-zinc-400 shrink-0">
              {shortcut}
            </kbd>
          </motion.button>

          {/* Origin-Aware Region Menu */}
          <div ref={regionRef} className="relative">
            <button
              type="button"
              onClick={() => setIsRegionMenuOpen((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && isRegionMenuOpen) {
                  e.stopPropagation();
                  setIsRegionMenuOpen(false);
                }
              }}
              aria-haspopup="menu"
              aria-expanded={isRegionMenuOpen}
              title="Select release region"
              aria-label={`Current Region: ${preferredRegion}. Click to switch.`}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full hover:bg-white/[0.07] text-xs font-sans font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <Globe2 className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="font-sans font-semibold text-xs">{preferredRegion}</span>
              <ChevronDown
                className={`h-3 w-3 text-zinc-500 transition-transform duration-200 ${
                  isRegionMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <OriginAwareMenu
              open={isRegionMenuOpen}
              origin="top-right"
              role="menu"
              ariaLabel="Select Release Region"
              instantUnmount={true}
              className="absolute right-0 mt-2 w-48 rounded-xl bg-cv-card-elevated border border-cv-border-strong p-1.5 shadow-cv-elevated z-50"
            >
              <div className="px-2.5 py-1.5 text-[10px] font-sans font-medium uppercase tracking-wider text-cv-text-muted">
                Region Schedule
              </div>
              {SUPPORTED_REGIONS.map((region) => {
                const isActive = preferredRegion === region.code;
                return (
                  <button
                    key={region.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => {
                      setPreferredRegion(region.code);
                      setIsRegionMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-sans transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-cv-surface-hover text-cv-text font-semibold'
                        : 'text-cv-text-secondary hover:bg-cv-surface hover:text-cv-text'
                    }`}
                  >
                    <span>
                      {region.label} ({region.code})
                    </span>
                    {isActive && <Check className="h-3.5 w-3.5 text-cv-cobalt shrink-0" />}
                  </button>
                );
              })}
            </OriginAwareMenu>
          </div>

          {/* Watchlist / Favorites Ghost Links */}
          {user ? (
            <>
              <Link
                to="/watchlist"
                className="flex items-center gap-1.5 p-2 rounded-full hover:bg-white/[0.07] text-zinc-400 hover:text-white text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                title="My Watchlist"
                aria-label="Open Watchlist"
              >
                <Bookmark className="h-3.5 w-3.5 shrink-0" />
              </Link>
              <Link
                to="/favorites"
                className="flex items-center gap-1.5 p-2 rounded-full hover:bg-white/[0.07] text-zinc-400 hover:text-cv-heart text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                title="My Favorites"
                aria-label="Open Favorites"
              >
                <Heart className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </>
          ) : (
            <Link
              to="/#watchlist-teaser"
              className="flex items-center gap-1.5 p-2 rounded-full hover:bg-white/[0.07] text-zinc-400 hover:text-white text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              title="Open Watchlist"
              aria-label="Open Watchlist"
            >
              <Bookmark className="h-3.5 w-3.5 shrink-0" />
            </Link>
          )}

          {/* Auth Controls */}
          {isAuthLoading && !isInitialized ? (
            <div
              className="w-20 h-8 rounded-full bg-white/[0.06] animate-pulse"
              aria-hidden="true"
            />
          ) : user ? (
            <div className="flex items-center gap-1.5 pl-1">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.14] text-white text-xs font-sans font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap"
                aria-label="Open member profile"
                title={memberDisplayName}
              >
                <span className="h-5 w-5 rounded-full bg-cv-surface-hover border border-white/20 text-white text-[10px] font-sans font-semibold flex items-center justify-center shrink-0">
                  {memberInitial}
                </span>
                <span className="hidden xl:inline max-w-[110px] truncate">
                  {memberDisplayName}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex items-center gap-1.5 p-2 rounded-full hover:bg-white/[0.07] text-zinc-400 hover:text-white text-xs font-sans font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-1">
              <Link
                to="/login"
                className="px-2.5 py-1.5 text-[13px] font-sans font-medium text-zinc-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-full whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center px-5 py-2 rounded-full bg-[#DC2626] hover:bg-[#EF4444] text-white text-[13px] font-sans font-medium shadow-[0_4px_20px_rgba(220,38,38,0.35)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 whitespace-nowrap"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile / Tablet Compact Controls */}
        <div className="flex items-center gap-2 lg:hidden shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              toggleCommandPalette();
            }}
            className="md:hidden p-2 text-zinc-400 hover:text-white rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label="Open Search"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-zinc-200 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile & Tablet Origin-Aware Drawer */}
      <OriginAwareMenu
        open={isMobileMenuOpen}
        origin="top"
        instantUnmount={true}
        className="lg:hidden relative z-20 border-b border-white/[0.08] bg-[#0D0D10]/98 backdrop-blur-xl px-5 py-6 shadow-cv-elevated"
      >
        <div className="max-w-7xl mx-auto flex flex-col space-y-3 font-sans text-sm text-cv-text">
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              toggleCommandPalette();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-sm font-sans text-cv-text-secondary hover:text-cv-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
            aria-label="Search Movies and TV Shows"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <span className="flex items-center gap-2.5">
              <Search className="h-4 w-4 text-cv-text-muted" />
              <span>Search movies &amp; TV...</span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-medium bg-cv-card border border-cv-border rounded text-cv-text-secondary">
              {shortcut}
            </kbd>
          </button>

          <div className="grid grid-cols-2 gap-1.5 pt-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-2.5 py-2 rounded-lg text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/#latest-releases"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-2.5 py-2 rounded-lg text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface transition-colors"
            >
              Latest Releases
            </Link>
            <Link
              to="/#top-rated"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-2.5 py-2 rounded-lg text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface transition-colors"
            >
              Top Rated
            </Link>
            <Link
              to="/#coming-soon"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-2.5 py-2 rounded-lg text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface transition-colors"
            >
              Coming Soon
            </Link>
          </div>

          <div className="pt-3 border-t border-cv-border flex flex-col gap-2">
            <div className="flex items-center justify-between px-2.5 py-1.5 md:hidden">
              <span className="text-xs text-cv-text-secondary">Release Region</span>
              <button
                type="button"
                onClick={() => setPreferredRegion(preferredRegion === 'IN' ? 'US' : 'IN')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cv-surface border border-cv-border text-xs font-mono font-medium text-cv-text"
              >
                <Globe2 className="h-3.5 w-3.5 text-cv-text-muted" />
                <span>{preferredRegion}</span>
              </button>
            </div>

            <Link
              to={user ? '/watchlist' : '/#watchlist-teaser'}
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-2.5 py-2 rounded-lg text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface flex items-center gap-2 transition-colors"
            >
              <Bookmark className="h-4 w-4" />
              <span>{user ? 'My Watchlist' : 'My Vault'}</span>
            </Link>

            {user && (
              <Link
                to="/favorites"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-2.5 py-2 rounded-lg text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface flex items-center gap-2 transition-colors"
              >
                <Heart className="h-4 w-4 text-cv-heart" />
                <span>My Favorites</span>
              </Link>
            )}
          </div>

          {/* Mobile Drawer Auth Actions */}
          <div className="pt-3 border-t border-cv-border space-y-2.5">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-sm font-medium text-cv-text transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <UserIcon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{memberDisplayName}</span>
                  </span>
                  <span className="text-[11px] font-medium text-cv-text-secondary uppercase tracking-wider">
                    Profile
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-sm font-medium text-cv-text-secondary hover:text-cv-text transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-sm font-medium text-cv-text transition-colors"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text text-sm font-semibold transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </OriginAwareMenu>
    </header>
  );
}
