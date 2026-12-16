import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useUIStore } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { getPlatformShortcut } from '@/lib/platform';

const NAV_LINKS = [
  { to: '/#featured', label: 'Featured' },
  { to: '/#trending', label: 'Trending' },
  { to: '/#genres', label: 'Genres' },
  { to: '/#latest-releases', label: 'Releases' },
  { to: '/#series', label: 'TV Shows' },
  { to: '/#calendar', label: 'Calendar' },
  { to: '/#verdicts', label: 'Verdicts' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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
    <header className="sticky top-0 z-40 transform-gpu bg-[#171B18] border-b border-[#333B32]">
      {/* Primary Navigation Bar */}
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4"
        aria-label="Main Navigation"
      >
        {/* Brand Wordmark + Desktop Editorial Links */}
        <div className="flex items-center gap-7 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83] rounded shrink-0"
          >
            {/* Minimal Architectural Aperture Mark */}
            <span
              className="h-7 w-7 rounded-sm border border-[#78835C] bg-[#242C25] flex items-center justify-center shrink-0 group-hover:border-[#A5AE83] transition-colors"
              aria-hidden="true"
            >
              <span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-[#A5AE83]" />
            </span>

            <div className="flex items-baseline gap-1.5">
              <span className="font-editorial text-xl sm:text-[22px] font-semibold tracking-[0.08em] text-[#FAF9F5] group-hover:text-[#A5AE83] transition-colors">
                CINEVAULT
              </span>
              <span className="text-[10px] font-sans font-medium tracking-[0.14em] text-[#A5AE83]">
                2.0
              </span>
            </div>
          </Link>

          {/* Desktop Primary Links */}
          <div className="hidden xl:flex items-center gap-5 text-[13px] font-sans font-medium text-[#E3E1D7] whitespace-nowrap">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="py-1 border-b border-transparent hover:text-[#FAF9F5] hover:border-[#78835C] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop & Tablet Utility Actions */}
        <div className="hidden md:flex items-center gap-2 shrink-0 whitespace-nowrap">
          {/* Omni-Search Platform-Aware Trigger */}
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              toggleCommandPalette();
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] hover:border-[#78835C] text-[#E3E1D7] hover:text-[#FAF9F5] text-xs font-sans transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83] whitespace-nowrap shrink-0"
            aria-label="Open Omni-Search Command Palette"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <Search className="h-3.5 w-3.5 text-[#A5AE83] group-hover:text-[#FAF9F5] transition-colors shrink-0" />
            <span>Search...</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-sans font-medium bg-[#171B18] border border-[#333B32] rounded text-[#A5AE83]">
              {shortcut}
            </kbd>
          </button>

          {/* Region Switcher */}
          <button
            type="button"
            onClick={() => setPreferredRegion(preferredRegion === 'IN' ? 'US' : 'IN')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] hover:border-[#78835C] text-xs font-sans font-medium text-[#E3E1D7] hover:text-[#FAF9F5] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            title="Click to cycle active release region"
            aria-label={`Current Region: ${preferredRegion}. Click to switch.`}
          >
            <Globe2 className="h-3.5 w-3.5 text-[#A5AE83] shrink-0" />
            <span>{preferredRegion}</span>
          </button>

          {/* Watchlist / Favorites / Vault Triggers */}
          {user ? (
            <>
              <Link
                to="/watchlist"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] hover:border-[#78835C] text-[#FAF9F5] text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83]"
                title="My Watchlist"
                aria-label="Open Watchlist"
              >
                <Bookmark className="h-3.5 w-3.5 text-[#A5AE83] shrink-0" />
                <span className="hidden 2xl:inline">Watchlist</span>
              </Link>
              <Link
                to="/favorites"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] hover:border-[#78835C] text-[#FAF9F5] text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83]"
                title="My Favorites"
                aria-label="Open Favorites"
              >
                <Heart className="h-3.5 w-3.5 text-[#A5AE83] shrink-0" />
                <span className="hidden 2xl:inline">Favorites</span>
              </Link>
            </>
          ) : (
            <Link
              to="/#watchlist-teaser"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] hover:border-[#78835C] text-[#FAF9F5] text-xs font-sans font-medium transition-colors shrink-0 whitespace-nowrap"
              title="Open Watchlist"
              aria-label="Open Watchlist"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#A5AE83] shrink-0" />
              <span className="hidden 2xl:inline">Watchlist</span>
            </Link>
          )}

          {/* Authentication Controls */}
          {isAuthLoading && !isInitialized ? (
            <div
              className="w-20 h-8 rounded bg-[#242C25] border border-[#333B32] animate-pulse"
              aria-hidden="true"
            />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] hover:border-[#78835C] text-[#FAF9F5] text-xs font-sans font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83] whitespace-nowrap"
                aria-label="Open member profile"
                title={memberDisplayName}
              >
                <span className="h-5 w-5 rounded-full bg-[#555F43] text-[#FAF9F5] text-[10px] font-sans font-semibold flex items-center justify-center shrink-0">
                  {memberInitial}
                </span>
                <span className="hidden 2xl:inline max-w-[110px] truncate">
                  {memberDisplayName}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#171B18] hover:bg-[#242C25] border border-[#333B32] hover:border-[#78835C] text-[#E3E1D7] hover:text-[#FAF9F5] text-xs font-sans font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83] whitespace-nowrap"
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
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] text-[#E3E1D7] hover:text-[#FAF9F5] text-xs font-sans font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83] whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5 text-[#A5AE83]" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center px-3.5 py-1.5 rounded bg-[#FAF9F5] hover:bg-[#E3E1D7] text-[#171B18] text-xs font-sans font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83] whitespace-nowrap"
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
            className="md:hidden p-2 text-[#E3E1D7] hover:text-[#FAF9F5] border border-[#333B32] rounded bg-[#242C25] hover:bg-[#333B32] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83]"
            aria-label="Open Search"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-[#FAF9F5] border border-[#333B32] rounded bg-[#242C25] hover:bg-[#333B32] transition-colors cursor-pointer"
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile & Tablet Drawer */}
      {isMobileMenuOpen && (
        <div className="xl:hidden border-b border-[#333B32] bg-[#171B18] px-5 py-6">
          <div className="max-w-7xl mx-auto flex flex-col space-y-3 font-sans text-sm text-[#FAF9F5]">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                toggleCommandPalette();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] text-sm font-sans text-[#E3E1D7] hover:text-[#FAF9F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5AE83]"
              aria-label="Search Movies and TV Shows"
              aria-haspopup="dialog"
              aria-expanded={isCommandPaletteOpen}
            >
              <span className="flex items-center gap-2.5">
                <Search className="h-4 w-4 text-[#A5AE83]" />
                <span>Search movies &amp; TV...</span>
              </span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-sans font-medium bg-[#171B18] border border-[#333B32] rounded text-[#A5AE83]">
                {shortcut}
              </kbd>
            </button>

            <div className="grid grid-cols-2 gap-1.5 pt-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-2.5 py-2 rounded text-[#E3E1D7] hover:text-[#FAF9F5] hover:bg-[#242C25] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/#top-rated"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-2.5 py-2 rounded text-[#E3E1D7] hover:text-[#FAF9F5] hover:bg-[#242C25] transition-colors"
              >
                Top Rated
              </Link>
              <Link
                to="/#coming-soon"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-2.5 py-2 rounded text-[#E3E1D7] hover:text-[#FAF9F5] hover:bg-[#242C25] transition-colors"
              >
                Coming Soon
              </Link>
            </div>

            <div className="pt-3 border-t border-[#333B32] flex flex-col gap-2">
              <div className="flex items-center justify-between px-2.5 py-1.5 md:hidden">
                <span className="text-xs text-[#E3E1D7]">Release Region</span>
                <button
                  type="button"
                  onClick={() => setPreferredRegion(preferredRegion === 'IN' ? 'US' : 'IN')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#242C25] border border-[#333B32] text-xs font-medium text-[#FAF9F5]"
                >
                  <Globe2 className="h-3.5 w-3.5 text-[#A5AE83]" />
                  <span>{preferredRegion}</span>
                </button>
              </div>

              <Link
                to={user ? '/watchlist' : '/#watchlist-teaser'}
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-2.5 py-2 rounded text-[#E3E1D7] hover:text-[#FAF9F5] hover:bg-[#242C25] flex items-center gap-2 transition-colors"
              >
                <Bookmark className="h-4 w-4 text-[#A5AE83]" />
                <span>{user ? 'My Watchlist' : 'My Vault'}</span>
              </Link>

              {user && (
                <Link
                  to="/favorites"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-2.5 py-2 rounded text-[#E3E1D7] hover:text-[#FAF9F5] hover:bg-[#242C25] flex items-center gap-2 transition-colors"
                >
                  <Heart className="h-4 w-4 text-[#A5AE83]" />
                  <span>My Favorites</span>
                </Link>
              )}
            </div>

            {/* Mobile Drawer Auth Actions */}
            <div className="pt-3 border-t border-[#333B32] space-y-2.5">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] text-sm font-medium text-[#FAF9F5] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <UserIcon className="h-4 w-4 text-[#A5AE83] shrink-0" />
                      <span className="truncate">{memberDisplayName}</span>
                    </span>
                    <span className="text-[11px] font-medium text-[#A5AE83] uppercase tracking-wider">
                      Profile
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] text-sm font-medium text-[#E3E1D7] hover:text-[#FAF9F5] transition-colors cursor-pointer"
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
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded bg-[#242C25] hover:bg-[#333B32] border border-[#333B32] text-sm font-medium text-[#FAF9F5] transition-colors"
                  >
                    <LogIn className="h-4 w-4 text-[#A5AE83]" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center px-3 py-2.5 rounded bg-[#FAF9F5] hover:bg-[#E3E1D7] text-[#171B18] text-sm font-semibold transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
