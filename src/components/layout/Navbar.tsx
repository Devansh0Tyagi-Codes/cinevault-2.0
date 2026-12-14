import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Globe2,
  Menu,
  X,
  Bookmark,
  Heart,
  Clapperboard,
  Calendar,
  Sparkles,
  LogIn,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { useUIStore } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { getPlatformShortcut } from '@/lib/platform';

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
    <header className="sticky top-0 z-40 transform-gpu bg-[#446879] border-b border-[#6D8795] transition-colors">
      {/* Primary Navigation Bar */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4" aria-label="Main Navigation">
        {/* Brand Wordmark */}
        <div className="flex items-center space-x-5 shrink-0">
          <Link
            to="/"
            className="flex items-center space-x-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded shrink-0"
          >
            <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-[#304957] shadow-subtle">
              <Clapperboard className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-widest text-white group-hover:text-[#E1E9ED] transition-colors">
                CINEVAULT
              </span>
              <span className="text-[10px] font-mono font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#527789] border border-[#6D8795] text-white">
                2.0
              </span>
            </div>
          </Link>

          {/* Desktop Primary Links */}
          <div className="hidden min-[1380px]:flex items-center space-x-3.5 2xl:space-x-5 text-[13px] font-medium tracking-wide text-[#E1E9ED] whitespace-nowrap">
            <Link
              to="/#featured"
              className="hover:text-white transition-colors py-1"
            >
              Featured
            </Link>
            <Link
              to="/#latest-releases"
              className="hover:text-white transition-colors py-1 flex items-center space-x-1"
            >
              <span>Latest Releases</span>
            </Link>
            <Link
              to="/#coming-soon"
              className="hover:text-white transition-colors py-1"
            >
              Coming Soon
            </Link>
            <Link
              to="/#trending"
              className="hover:text-white transition-colors py-1"
            >
              Trending
            </Link>
            <Link
              to="/#series"
              className="hover:text-white transition-colors py-1"
            >
              Series
            </Link>
            <Link
              to="/#calendar"
              className="hover:text-white transition-colors py-1 flex items-center space-x-1"
            >
              <Calendar className="h-3 w-3 text-[#C4D2D9]" />
              <span>Calendar</span>
            </Link>
            <Link
              to="/#verdicts"
              className="hover:text-white transition-colors py-1 flex items-center space-x-1 text-white font-semibold"
            >
              <Sparkles className="h-3 w-3 text-[#C4D2D9]" />
              <span>Verdicts</span>
            </Link>
          </div>
        </div>

        {/* Desktop Utility Actions */}
        <div className="hidden md:flex items-center space-x-2 shrink-0 whitespace-nowrap">
          {/* Omni-Search Platform-Aware Trigger */}
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              toggleCommandPalette();
            }}
            className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-[#E1E9ED] hover:text-white text-xs transition-colors cursor-pointer group shadow-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
            aria-label="Open Omni-Search Command Palette"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <Search className="h-3.5 w-3.5 text-[#C4D2D9] group-hover:text-white transition-colors shrink-0" />
            <span className="font-sans">Search...</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-[#385665] border border-[#6D8795] rounded text-[#C4D2D9] font-semibold">
              {shortcut}
            </kbd>
          </button>

          {/* Region Switcher */}
          <button
            onClick={() => setPreferredRegion(preferredRegion === 'IN' ? 'US' : 'IN')}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-xs font-mono text-[#E1E9ED] hover:text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            title="Click to cycle active release region"
            aria-label={`Current Region: ${preferredRegion}. Click to switch.`}
          >
            <Globe2 className="h-3.5 w-3.5 text-[#C4D2D9] shrink-0" />
            <span>{preferredRegion}</span>
          </button>

          {/* Watchlist / Favorites / Vault Triggers */}
          {user ? (
            <>
              <Link
                to="/watchlist"
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-white text-xs font-medium transition-colors shadow-subtle shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                title="My Watchlist"
                aria-label="Open Watchlist"
              >
                <Bookmark className="h-3.5 w-3.5 text-[#C4D2D9] shrink-0" />
                <span className="hidden 2xl:inline">Watchlist</span>
              </Link>
              <Link
                to="/favorites"
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-white text-xs font-medium transition-colors shadow-subtle shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                title="My Favorites"
                aria-label="Open Favorites"
              >
                <Heart className="h-3.5 w-3.5 text-[#C4D2D9] shrink-0" />
                <span className="hidden 2xl:inline">Favorites</span>
              </Link>
            </>
          ) : (
            <Link
              to="/#watchlist-teaser"
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-white text-xs font-medium transition-colors shadow-subtle shrink-0 whitespace-nowrap"
              title="Open Watchlist"
              aria-label="Open Watchlist"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#C4D2D9] shrink-0" />
              <span className="hidden 2xl:inline">My Vault</span>
            </Link>
          )}

          {/* Authentication Controls (Milestone 5) */}
          {isAuthLoading && !isInitialized ? (
            <div
              className="w-20 h-8 rounded-lg bg-[#527789] border border-[#6D8795] animate-pulse"
              aria-hidden="true"
            />
          ) : user ? (
            <div className="flex items-center space-x-2">
              <Link
                to="/profile"
                className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-white text-xs font-medium transition-colors shadow-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
                aria-label="Open member profile"
                title={memberDisplayName}
              >
                <span className="h-5 w-5 rounded-full bg-[#304957] border border-[#8CA4B1] text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                  {memberInitial}
                </span>
                <span className="hidden xl:inline max-w-[110px] truncate">
                  {memberDisplayName}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#385665] hover:bg-[#304957] border border-[#6D8795] text-[#E1E9ED] hover:text-white text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-[#E1E9ED] hover:text-white text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5 text-[#C4D2D9]" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white hover:bg-[#E1E9ED] text-[#304957] text-xs font-display font-bold tracking-wide transition-colors shadow-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu & Search Button */}
        <div className="flex items-center space-x-2 min-[1380px]:hidden shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              toggleCommandPalette();
            }}
            className="md:hidden p-2 text-[#E1E9ED] hover:text-white border border-[#6D8795] rounded-lg bg-[#527789] hover:bg-[#385665] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Open Search"
            aria-haspopup="dialog"
            aria-expanded={isCommandPaletteOpen}
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-white border border-[#6D8795] rounded-lg bg-[#527789] hover:bg-[#385665]"
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="min-[1380px]:hidden border-b border-[#6D8795] bg-[#446879] px-6 py-6 animate-in fade-in slide-in-from-top-2 duration-200 shadow-card">
          <div className="flex flex-col space-y-4 font-display text-base text-white">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                toggleCommandPalette();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-sm font-sans text-[#E1E9ED] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Search Movies and TV Shows"
              aria-haspopup="dialog"
              aria-expanded={isCommandPaletteOpen}
            >
              <span className="flex items-center space-x-2.5">
                <Search className="h-4 w-4 text-[#C4D2D9]" />
                <span>Search movies &amp; TV...</span>
              </span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-[#385665] border border-[#6D8795] rounded text-[#C4D2D9] font-semibold">
                {shortcut}
              </kbd>
            </button>
            <Link
              to="/#featured"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 hover:text-[#E1E9ED] transition-colors"
            >
              Featured Spotlight
            </Link>
            <Link
              to="/#latest-releases"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 hover:text-[#E1E9ED] transition-colors"
            >
              Latest Movie Releases
            </Link>
            <Link
              to="/#coming-soon"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 hover:text-[#E1E9ED] transition-colors"
            >
              Coming Soon
            </Link>
            <Link
              to="/#trending"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 hover:text-[#E1E9ED] transition-colors"
            >
              Trending Movies
            </Link>
            <Link
              to="/#series"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 hover:text-[#E1E9ED] transition-colors"
            >
              Popular TV Shows
            </Link>
            <Link
              to="/#calendar"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 flex items-center space-x-2 text-[#E1E9ED] hover:text-white"
            >
              <Calendar className="h-4 w-4" />
              <span>Release Calendar</span>
            </Link>
            <Link
              to="/#verdicts"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 flex items-center space-x-2 font-medium text-white"
            >
              <Sparkles className="h-4 w-4 text-[#C4D2D9]" />
              <span>Community Verdicts</span>
            </Link>
            <Link
              to={user ? '/watchlist' : '/#watchlist-teaser'}
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 text-[#E1E9ED] hover:text-white flex items-center space-x-2"
            >
              <Bookmark className="h-4 w-4 text-[#C4D2D9]" />
              <span>{user ? 'My Watchlist' : 'My Vault'}</span>
            </Link>
            {user && (
              <Link
                to="/favorites"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-1 text-[#E1E9ED] hover:text-white flex items-center space-x-2"
              >
                <Heart className="h-4 w-4 text-[#C4D2D9]" />
                <span>My Favorites</span>
              </Link>
            )}

            {/* Mobile Drawer Auth Actions (Milestone 5) */}
            <div className="pt-4 mt-1 border-t border-[#6D8795] space-y-2.5 font-sans">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-sm font-medium text-white transition-colors"
                  >
                    <span className="flex items-center space-x-2.5 min-w-0">
                      <UserIcon className="h-4 w-4 text-[#C4D2D9] shrink-0" />
                      <span className="truncate">{memberDisplayName}</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#E1E9ED] uppercase">
                      Profile
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="w-full flex items-center justify-center space-x-2 px-3.5 py-2.5 rounded-lg bg-[#385665] hover:bg-[#304957] border border-[#6D8795] text-sm font-medium text-[#E1E9ED] hover:text-white transition-colors cursor-pointer"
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
                    className="flex items-center justify-center space-x-1.5 px-3 py-2.5 rounded-lg bg-[#527789] hover:bg-[#385665] border border-[#6D8795] text-sm font-medium text-white transition-colors"
                  >
                    <LogIn className="h-4 w-4 text-[#C4D2D9]" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center px-3 py-2.5 rounded-lg bg-white hover:bg-[#E1E9ED] text-[#304957] text-sm font-display font-bold transition-colors"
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
