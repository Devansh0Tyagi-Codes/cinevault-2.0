import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  { to: '/#featured', label: 'Featured' },
  { to: '/#trending', label: 'Trending' },
  { to: '/#genres', label: 'Genres' },
  { to: '/#latest-releases', label: 'Releases' },
  { to: '/#series', label: 'TV Shows' },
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
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRegionMenuOpen, setIsRegionMenuOpen] = useState(false);
  const [isSearchHovered, setIsSearchHovered] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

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
    <header className="sticky top-0 z-40 transform-gpu bg-cv-canvas/95 backdrop-blur-md border-b border-cv-border transition-colors duration-300">
      {/* Primary Navigation Bar */}
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4"
        aria-label="Main Navigation"
      >
        {/* Brand Wordmark + Desktop Editorial Links */}
        <div className="flex items-center gap-7 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent rounded shrink-0"
          >
            {/* Minimal Architectural Aperture Mark */}
            <span
              className="h-7 w-7 rounded-md border border-cv-border-strong bg-cv-surface flex items-center justify-center shrink-0 group-hover:border-cv-accent transition-colors"
              aria-hidden="true"
            >
              <span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-cv-accent" />
            </span>

            <div className="flex items-baseline gap-1.5">
              <span className="font-editorial text-xl sm:text-[22px] font-semibold tracking-[0.08em] text-cv-text group-hover:text-cv-accent transition-colors">
                CINEVAULT
              </span>
              <span className="text-[10px] font-sans font-medium tracking-[0.14em] text-cv-accent">
                2.0
              </span>
            </div>
          </Link>

          {/* Desktop Primary Links */}
          <div className="hidden xl:flex items-center gap-5 text-[13px] font-sans font-medium text-cv-text-secondary whitespace-nowrap">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="py-1 border-b border-transparent hover:text-cv-text hover:border-cv-accent transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop & Tablet Utility Actions */}
        <div className="hidden md:flex items-center gap-2 shrink-0 whitespace-nowrap">
          {/* Expandable Omni-Search Trigger (#8 Search expand) */}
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
                    width: isSearchHovered || isCommandPaletteOpen ? 184 : 156,
                  }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent/70 text-cv-text-secondary hover:text-cv-text text-xs font-sans transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent whitespace-nowrap shrink-0 overflow-hidden"
            aria-label="Open Omni-Search Command Palette"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Search className="h-3.5 w-3.5 text-cv-accent group-hover:text-cv-text transition-colors shrink-0" />
              <span className="truncate">Search...</span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-sans font-medium bg-cv-card border border-cv-border rounded text-cv-accent shrink-0">
              {shortcut}
            </kbd>
          </motion.button>

          {/* Origin-Aware Region Menu (#7 Origin aware menu) */}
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
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent/70 text-xs font-sans font-medium text-cv-text-secondary hover:text-cv-text transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent"
            >
              <Globe2 className="h-3.5 w-3.5 text-cv-accent shrink-0" />
              <span>{preferredRegion}</span>
              <ChevronDown
                className={`h-3 w-3 text-cv-text-muted transition-transform duration-200 ${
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
              <div className="px-2.5 py-1.5 text-[10px] font-sans font-semibold uppercase tracking-[0.14em] text-cv-text-muted">
                Release Schedule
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
                        ? 'bg-cv-accent/15 text-cv-accent font-semibold'
                        : 'text-cv-text-secondary hover:bg-cv-surface hover:text-cv-text'
                    }`}
                  >
                    <span>
                      {region.label} ({region.code})
                    </span>
                    {isActive && <Check className="h-3.5 w-3.5 text-cv-accent shrink-0" />}
                  </button>
                );
              })}
            </OriginAwareMenu>
          </div>

          {/* Watchlist / Favorites / Vault Triggers */}
          {user ? (
            <>
              <Link
                to="/watchlist"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent/70 text-cv-text text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent"
                title="My Watchlist"
                aria-label="Open Watchlist"
              >
                <Bookmark className="h-3.5 w-3.5 text-cv-accent shrink-0" />
                <span className="hidden 2xl:inline">Watchlist</span>
              </Link>
              <Link
                to="/favorites"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-heart/70 text-cv-text text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent"
                title="My Favorites"
                aria-label="Open Favorites"
              >
                <Heart className="h-3.5 w-3.5 text-cv-heart shrink-0" />
                <span className="hidden 2xl:inline">Favorites</span>
              </Link>
            </>
          ) : (
            <Link
              to="/#watchlist-teaser"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent/70 text-cv-text text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap"
              title="Open Watchlist"
              aria-label="Open Watchlist"
            >
              <Bookmark className="h-3.5 w-3.5 text-cv-accent shrink-0" />
              <span className="hidden 2xl:inline">Watchlist</span>
            </Link>
          )}

          {/* Authentication Controls */}
          {isAuthLoading && !isInitialized ? (
            <div
              className="w-20 h-8 rounded-xl bg-cv-surface border border-cv-border animate-pulse"
              aria-hidden="true"
            />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent/70 text-cv-text text-xs font-sans font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent whitespace-nowrap"
                aria-label="Open member profile"
                title={memberDisplayName}
              >
                <span className="h-5 w-5 rounded-full bg-cv-btn-primary text-cv-btn-primary-text text-[10px] font-sans font-semibold flex items-center justify-center shrink-0">
                  {memberInitial}
                </span>
                <span className="hidden 2xl:inline max-w-[110px] truncate">
                  {memberDisplayName}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cv-card hover:bg-cv-surface-hover border border-cv-border hover:border-cv-accent/70 text-cv-text-secondary hover:text-cv-text text-xs font-sans font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent whitespace-nowrap"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-cv-text-secondary hover:text-cv-text text-xs font-sans font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5 text-cv-accent" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text text-xs font-sans font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent whitespace-nowrap"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile / Tablet Menu & Search Controls */}
        <div className="flex items-center gap-2 xl:hidden shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              toggleCommandPalette();
            }}
            className="md:hidden p-2 text-cv-text-secondary hover:text-cv-text border border-cv-border rounded-lg bg-cv-surface hover:bg-cv-surface-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent"
            aria-label="Open Search"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-cv-text border border-cv-border rounded-lg bg-cv-surface hover:bg-cv-surface-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent"
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile & Tablet Origin-Aware Drawer */}
      <OriginAwareMenu
        open={isMobileMenuOpen}
        origin="top"
        instantUnmount={true}
        className="xl:hidden border-b border-cv-border bg-cv-card-elevated px-5 py-6 shadow-cv-elevated"
      >
        <div className="max-w-7xl mx-auto flex flex-col space-y-3 font-sans text-sm text-cv-text">
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              toggleCommandPalette();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-sm font-sans text-cv-text-secondary hover:text-cv-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent"
            aria-label="Search Movies and TV Shows"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <span className="flex items-center gap-2.5">
              <Search className="h-4 w-4 text-cv-accent" />
              <span>Search movies &amp; TV...</span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-sans font-medium bg-cv-card border border-cv-border rounded text-cv-accent">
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cv-surface border border-cv-border text-xs font-medium text-cv-text"
              >
                <Globe2 className="h-3.5 w-3.5 text-cv-accent" />
                <span>{preferredRegion}</span>
              </button>
            </div>

            <Link
              to={user ? '/watchlist' : '/#watchlist-teaser'}
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-2.5 py-2 rounded-lg text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface flex items-center gap-2 transition-colors"
            >
              <Bookmark className="h-4 w-4 text-cv-accent" />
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
                    <UserIcon className="h-4 w-4 text-cv-accent shrink-0" />
                    <span className="truncate">{memberDisplayName}</span>
                  </span>
                  <span className="text-[11px] font-medium text-cv-accent uppercase tracking-wider">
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
                  <LogIn className="h-4 w-4 text-cv-accent" />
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
