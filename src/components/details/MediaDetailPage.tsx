import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useMediaDetails, useMediaVideos, useMediaCredits } from '@/hooks/useMediaDetails';
import { MediaType } from '@/types/media';
import MediaSkeleton from '@/components/common/MediaSkeleton';
import ErrorCard from '@/components/common/ErrorCard';
import { didComeFromDiscovery } from '@/components/common/ScrollManager';
import MediaDetailHero from './MediaDetailHero';
import TrailerPlayer from './TrailerPlayer';
import CastCarousel from './CastCarousel';
import WhereToWatch from './WhereToWatch';
import ReviewsSection from '@/components/reviews/ReviewsSection';

interface MediaDetailPageProps {
  mediaType: MediaType;
}

export default function MediaDetailPage({ mediaType }: MediaDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading, isError, error, refetch } = useMediaDetails(id, mediaType);
  const {
    data: videoData,
    isLoading: isVideoLoading,
    isError: isVideoError,
    refetch: refetchVideos,
  } = useMediaVideos(id, mediaType);
  const {
    data: creditsData,
    isLoading: isCreditsLoading,
    isError: isCreditsError,
    refetch: refetchCredits,
  } = useMediaCredits(id, mediaType);

  const handleScrollToTrailer = () => {
    document.getElementById('trailer-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBackToDiscovery = () => {
    if (didComeFromDiscovery()) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 bg-cv-canvas min-h-screen transition-colors duration-300" role="status" aria-label="Loading media details">
        <div className="flex items-center space-x-2 text-xs font-mono text-cv-text-muted">
          <button
            type="button"
            onClick={handleBackToDiscovery}
            className="flex items-center space-x-1.5 hover:text-cv-text transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>DISCOVERY FEED</span>
          </button>
        </div>
        <MediaSkeleton aspectRatio="2.39/1" className="w-full h-80 sm:h-96" />
      </div>
    );
  }

  if (isError || !data?.details) {
    return (
      <div className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 bg-cv-canvas min-h-screen transition-colors duration-300">
        <button
          type="button"
          onClick={handleBackToDiscovery}
          className="flex items-center space-x-2 text-xs font-mono text-cv-text-muted hover:text-cv-text transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>RETURN TO DISCOVERY</span>
        </button>
        <ErrorCard
          title="Media Details Unavailable"
          message={error instanceof Error ? error.message : 'The requested title could not be retrieved from the TMDB registry.'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { details } = data;
  const hasTrailer = Boolean(videoData?.primaryTrailer);

  return (
    <div className="bg-cv-canvas min-h-screen text-cv-text transition-colors duration-300">
      {/* 1. Cinematic Media Detail Hero */}
      <MediaDetailHero
        details={details}
        hasTrailer={hasTrailer}
        onWatchTrailer={handleScrollToTrailer}
      />

      {/* 2. Dynamic Motion Picture Trailer Player */}
      <TrailerPlayer
        primaryTrailer={videoData?.primaryTrailer || null}
        title={details.title}
        isLoading={isVideoLoading}
        isError={isVideoError}
        onRetry={() => refetchVideos()}
      />

      {/* 3. Cast & Crew Leadership Carousel */}
      <CastCarousel
        cast={creditsData?.cast || []}
        crew={
          creditsData?.crew || {
            directors: [],
            writers: [],
            cinematographers: [],
            creators: [],
          }
        }
        isLoading={isCreditsLoading}
        isError={isCreditsError}
        onRetry={() => refetchCredits()}
      />

      {/* 4. Where to Watch Streaming Providers */}
      <WhereToWatch
        id={details.rawId}
        mediaType={mediaType}
        title={details.title}
      />

      {/* 5. Community Reviews & Ratings (Milestone 7) */}
      <ReviewsSection
        id={details.rawId}
        mediaType={mediaType}
        title={details.title}
      />
    </div>
  );
}
