import CinematicHero from './CinematicHero';
import LatestReleases from './LatestReleases';
import ComingSoon from './ComingSoon';
import TrendingMovies from './TrendingMovies';
import PopularSeries from './PopularSeries';
import TopRatedSection from './TopRatedSection';
import ReleaseCalendar from './ReleaseCalendar';
import CommunityVerdictsShowcase from '@/components/verdicts/CommunityVerdictsShowcase';
import WatchlistTeaser from './WatchlistTeaser';

export default function DiscoveryHome() {
  return (
    <>
      {/* Section 1: Cinematic Hero Spotlight */}
      <CinematicHero />

      {/* Section 2: Latest Movie Releases (In Theatres Now) */}
      <LatestReleases />

      {/* Section 3: Coming Soon (Theatrical & Digital Drops) */}
      <ComingSoon />

      {/* Section 4: Trending Movies (Weekly Pulse) */}
      <TrendingMovies />

      {/* Section 5: Popular TV Shows (Episodic Series) */}
      <PopularSeries />

      {/* Section 6: Top Rated Movies (Hall of Fame) */}
      <TopRatedSection />

      {/* Section 7: Release Calendar Radar */}
      <ReleaseCalendar />

      {/* Section 8: Community Verdicts Showcase */}
      <CommunityVerdictsShowcase />

      {/* Section 9: Personalized Watchlist Teaser */}
      <WatchlistTeaser />
    </>
  );
}
