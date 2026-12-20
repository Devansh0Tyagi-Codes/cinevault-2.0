import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Film,
  Globe2,
  Heart,
  Search,
  User as UserIcon,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';

export default function Footer() {
  const user = useAuthStore((state) => state.user);
  const preferredRegion = useUIStore((state) => state.preferredRegion);
  const setPreferredRegion = useUIStore((state) => state.setPreferredRegion);
  const toggleCommandPalette = useUIStore((state) => state.toggleCommandPalette);

  return (
    <footer
      className="relative bg-[#0B0B0E] border-t border-white/[0.08] text-cv-text-secondary text-xs font-sans overflow-hidden"
      role="contentinfo"
    >
      {/* Subtle Top Atmospheric Gradient Strip */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-cv-cobalt/80 via-white/25 to-[#DC2626]/80"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 lg:pb-24">
        {/* Main Two-Zone Architectural Layout (Left Dual Cards / Right Brand + 3-Column Directory) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-white/[0.07]">
          {/* Left Zone (5 cols): Two Stacked Action Studio Cards */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-2xl bg-[#121216] border border-white/[0.07] hover:border-white/[0.14] p-6 sm:p-7 space-y-4 transition-colors shadow-cv-subtle">
              <h3 className="font-sans text-lg sm:text-[21px] font-semibold tracking-[-0.025em] text-white leading-snug max-w-xs">
                Curate your cinema list. Never miss a premiere.
              </h3>
              <div>
                <Link
                  to={user ? '/watchlist' : '/signup'}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-white text-xs font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
                >
                  <span>{user ? 'Open My Watchlist' : 'Start Your Vault'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-[#121216] border border-white/[0.07] hover:border-white/[0.14] p-6 sm:p-7 space-y-4 transition-colors shadow-cv-subtle">
              <h3 className="font-sans text-lg sm:text-[21px] font-semibold tracking-[-0.025em] text-white leading-snug max-w-xs">
                Instant global search &amp; honest community verdicts.
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleCommandPalette}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cv-cobalt/65 hover:border-cv-cobalt bg-transparent hover:bg-cv-cobalt/12 text-blue-400 hover:text-white text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quick Search (Ctrl+K)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Zone (7 cols): Brand Header, Square Action Tiles & 3-Column Directory */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              {/* Brand Row + Quick Action Icon Tiles */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring rounded-md"
                >
                  <span
                    className="h-8 w-8 rounded-full bg-gradient-to-br from-cv-cobalt to-[#DC2626] p-[1.5px] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span className="h-full w-full rounded-full bg-[#0B0B0E] flex items-center justify-center">
                      <Film className="h-3.5 w-3.5 text-white" />
                    </span>
                  </span>
                  <span className="font-display text-xl font-bold tracking-[-0.03em] text-white">
                    CINEVAULT
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-white/[0.06] font-sans font-semibold text-[11px] text-zinc-400 tabular-nums">
                    2.0
                  </span>
                </Link>

                {/* Square Interactive Utility Tiles */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleCommandPalette}
                    aria-label="Footer quick search"
                    title="Quick Search (Ctrl+K)"
                    className="h-9 w-9 rounded-lg bg-[#15151A] hover:bg-[#1E1E24] border border-white/[0.08] hover:border-white/[0.18] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreferredRegion(preferredRegion === 'IN' ? 'US' : 'IN')}
                    aria-label={`Toggle discovery region (current: ${preferredRegion})`}
                    title={`Switch Region (${preferredRegion} ↔ US/IN)`}
                    className="h-9 px-2.5 rounded-lg bg-[#15151A] hover:bg-[#1E1E24] border border-white/[0.08] hover:border-white/[0.18] flex items-center gap-1.5 text-zinc-300 hover:text-white font-sans font-semibold text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
                  >
                    <Globe2 className="h-3.5 w-3.5 text-cv-cobalt" />
                    <span>{preferredRegion}</span>
                  </button>
                  <Link
                    to={user ? '/watchlist' : '/login'}
                    aria-label="Footer watchlist link"
                    title="My Watchlist"
                    className="h-9 w-9 rounded-lg bg-[#15151A] hover:bg-[#1E1E24] border border-white/[0.08] hover:border-white/[0.18] flex items-center justify-center text-zinc-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
                  >
                    <Bookmark className="h-4 w-4" />
                  </Link>
                  <Link
                    to={user ? '/favorites' : '/login'}
                    aria-label="Footer favorites link"
                    title="My Favorites"
                    className="h-9 w-9 rounded-lg bg-[#15151A] hover:bg-[#1E1E24] border border-white/[0.08] hover:border-white/[0.18] flex items-center justify-center text-zinc-400 hover:text-cv-heart transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
                  >
                    <Heart className="h-4 w-4" />
                  </Link>
                  <Link
                    to={user ? '/profile' : '/login'}
                    aria-label="Footer profile link"
                    title={user ? 'Member Profile' : 'Sign In'}
                    className="h-9 w-9 rounded-lg bg-[#15151A] hover:bg-[#1E1E24] border border-white/[0.08] hover:border-white/[0.18] flex items-center justify-center text-zinc-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-ring"
                  >
                    <UserIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Regional Status Sub-line */}
              <div className="mt-4 flex items-center gap-2 text-xs text-zinc-400">
                <Globe2 className="h-3.5 w-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                <span>
                  Region Feed: <strong className="text-zinc-200 font-medium">{preferredRegion}</strong> · Real-time TMDB Cinema Catalog &amp; Synced Personal Archive
                </span>
              </div>

              {/* Subtle Horizontal Hairline Divider */}
              <div className="my-7 border-t border-white/[0.08]" />

              {/* 3-Column Structured Directory */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
                <div className="space-y-3.5">
                  <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-white">
                    Discovery
                  </h4>
                  <ul className="space-y-2.5 text-[13px] text-zinc-400">
                    <li>
                      <Link
                        to="/#featured"
                        className="inline-flex items-center gap-1.5 text-cv-cobalt hover:text-blue-400 font-medium transition-colors"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-cv-cobalt" aria-hidden="true" />
                        <span>Spotlight</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/#trending" className="hover:text-white transition-colors">
                        Trending Now
                      </Link>
                    </li>
                    <li>
                      <Link to="/#genres" className="hover:text-white transition-colors">
                        Browse by Genre
                      </Link>
                    </li>
                    <li>
                      <Link to="/#latest-releases" className="hover:text-white transition-colors">
                        Latest Releases
                      </Link>
                    </li>
                    <li>
                      <Link to="/#series" className="hover:text-white transition-colors">
                        Popular TV Shows
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="space-y-3.5">
                  <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-white">
                    Editorial
                  </h4>
                  <ul className="space-y-2.5 text-[13px] text-zinc-400">
                    <li>
                      <Link to="/#top-rated" className="hover:text-white transition-colors">
                        Top Rated Canon
                      </Link>
                    </li>
                    <li>
                      <Link to="/#coming-soon" className="hover:text-white transition-colors">
                        Coming Soon
                      </Link>
                    </li>
                    <li>
                      <Link to="/#calendar" className="hover:text-white transition-colors">
                        Release Calendar
                      </Link>
                    </li>
                    <li>
                      <Link to="/#verdicts" className="hover:text-white transition-colors">
                        Community Verdicts
                      </Link>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={toggleCommandPalette}
                        className="hover:text-white transition-colors cursor-pointer"
                      >
                        Omni-Search
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="space-y-3.5">
                  <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-white">
                    Account
                  </h4>
                  <ul className="space-y-2.5 text-[13px] text-zinc-400">
                    <li>
                      <Link
                        to={user ? '/watchlist' : '/login'}
                        className="hover:text-white transition-colors"
                      >
                        My Watchlist
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={user ? '/favorites' : '/login'}
                        className="hover:text-white transition-colors"
                      >
                        Favorites
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={user ? '/profile' : '/signup'}
                        className="hover:text-white transition-colors"
                      >
                        {user ? 'Member Profile' : 'Create Account'}
                      </Link>
                    </li>
                    <li>
                      <Link to="/login" className="hover:text-white transition-colors">
                        Sign In
                      </Link>
                    </li>
                    <li>
                      <Link to="/forgot-password" className="hover:text-white transition-colors">
                        Reset Password
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Attribution & Compliance Strip */}
        <div className="pt-8 space-y-3 text-[11px] leading-relaxed text-zinc-500">
          <p>
            <strong className="text-zinc-300 font-medium">TMDB Attribution:</strong> This product uses the TMDB API but is not endorsed or certified by TMDB. Film metadata, artwork, and regional release schedules are provided by The Movie Database.
          </p>

          <p>
            <strong className="text-zinc-300 font-medium">Cinema Showtimes Notice:</strong> Release dates denote verified national theatrical releases and digital debuts. CineVault does not provide cinema seat booking or live screening schedules.
          </p>

          <div className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-zinc-500">
            <span>&copy; {new Date().getFullYear()} CineVault 2.0. All rights reserved.</span>
            <span className="font-sans font-semibold text-[11px] tracking-[0.12em] uppercase text-zinc-500">
              Obsidian Studio Architecture
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
