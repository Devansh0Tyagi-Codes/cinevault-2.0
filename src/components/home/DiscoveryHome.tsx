import CinematicHero from './CinematicHero';
import TrendingMovies from './TrendingMovies';
import BrowseByGenre from './BrowseByGenre';
import LatestReleases from './LatestReleases';
import PopularSeries from './PopularSeries';
import TopRatedSection from './TopRatedSection';
import ComingSoon from './ComingSoon';
import ReleaseCalendar from './ReleaseCalendar';
import CommunityVerdictsShowcase from '@/components/verdicts/CommunityVerdictsShowcase';
import WatchlistTeaser from './WatchlistTeaser';

export default function DiscoveryHome() {
  return (
    <>
      {/* 2. Featured Movie Hero (with Trending Rail) */}
      <CinematicHero />

      {/* 3. Trending Now */}
      <TrendingMovies />

      {/* 4. Browse by Genre */}
      <BrowseByGenre />

      {/* 5. Latest Releases */}
      <LatestReleases />

      {/* 6. Popular TV Shows */}
      <PopularSeries />

      {/* 7. Top Rated Movies */}
      <TopRatedSection />

      {/* 8. Coming Soon */}
      <ComingSoon />

      {/* 9. Release Calendar */}
      <ReleaseCalendar />

      {/* 10. Community Verdicts & M7 Reviews */}
      <CommunityVerdictsShowcase />

      {/* 11. Watchlist Preview */}
      <WatchlistTeaser />
    </>
  );
}
