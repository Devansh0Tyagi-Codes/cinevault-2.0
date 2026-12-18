import { Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';

export default function Footer() {
  const user = useAuthStore((state) => state.user);

  return (
    <footer
      className="bg-cv-canvas border-t border-cv-border text-cv-text-secondary text-xs font-sans transition-colors duration-300"
      role="contentinfo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Upper Editorial & Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-cv-border">
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="font-editorial text-2xl font-semibold tracking-[0.08em] text-cv-text">
                CINEVAULT
              </span>
              <span className="text-[11px] font-medium tracking-[0.14em] text-cv-accent">
                2.0
              </span>
            </div>
            <p className="text-cv-text-secondary font-sans text-sm max-w-md leading-relaxed">
              An editorial film and television discovery archive combining curated cinema presentation with real-time regional release tracking, community verdicts, and your personal watchlist.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-sans text-[11px] font-semibold text-cv-accent uppercase tracking-[0.14em]">
              Discovery
            </h4>
            <ul className="space-y-2 text-cv-text-secondary">
              <li>
                <Link to="/#featured" className="hover:text-cv-text transition-colors">
                  Featured Spotlight
                </Link>
              </li>
              <li>
                <Link to="/#trending" className="hover:text-cv-text transition-colors">
                  Trending Now
                </Link>
              </li>
              <li>
                <Link to="/#genres" className="hover:text-cv-text transition-colors">
                  Browse by Genre
                </Link>
              </li>
              <li>
                <Link to="/#latest-releases" className="hover:text-cv-text transition-colors">
                  Latest Releases
                </Link>
              </li>
              <li>
                <Link to="/#series" className="hover:text-cv-text transition-colors">
                  Popular TV Shows
                </Link>
              </li>
              <li>
                <Link to="/#calendar" className="hover:text-cv-text transition-colors">
                  Release Calendar
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-sans text-[11px] font-semibold text-cv-accent uppercase tracking-[0.14em]">
              Personal Vault
            </h4>
            <ul className="space-y-2 text-cv-text-secondary">
              <li>
                <Link
                  to={user ? '/watchlist' : '/login'}
                  className="hover:text-cv-text transition-colors"
                >
                  My Watchlist
                </Link>
              </li>
              <li>
                <Link
                  to={user ? '/favorites' : '/login'}
                  className="hover:text-cv-text transition-colors"
                >
                  Favorites
                </Link>
              </li>
              <li>
                <Link
                  to={user ? '/profile' : '/signup'}
                  className="hover:text-cv-text transition-colors"
                >
                  {user ? 'Member Profile' : 'Create Account'}
                </Link>
              </li>
              <li>
                <Link to="/#verdicts" className="hover:text-cv-text transition-colors">
                  Community Verdicts
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Lower Attribution & Notices */}
        <div className="pt-8 space-y-3 text-[11px] leading-relaxed text-cv-text-muted">
          <p>
            <strong className="text-cv-text font-medium">TMDB Attribution:</strong> This product uses the TMDB API but is not endorsed or certified by TMDB. Film metadata, artwork, and regional release schedules are provided by The Movie Database.
          </p>

          <p>
            <strong className="text-cv-text font-medium">Cinema Showtimes Notice:</strong> Release dates denote verified national theatrical releases and digital debuts. CineVault does not provide cinema seat booking or live screening schedules.
          </p>

          <div className="pt-4 border-t border-cv-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-cv-text-muted">
            <span>&copy; {new Date().getFullYear()} CineVault 2.0. Curated Film Discovery.</span>
            <span className="text-[11px] tracking-[0.12em] uppercase text-cv-accent">
              Archival Edition
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
