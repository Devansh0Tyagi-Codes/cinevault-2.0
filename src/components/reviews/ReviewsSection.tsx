import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpDown,
  Edit3,
  MessageSquarePlus,
  RefreshCw,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { useReviewMutations, useTitleReviews } from '@/hooks/useReviews';
import { sortAndFilterReviews } from '@/services/supabase/reviews';
import { useAuthStore } from '@/stores/auth-store';
import { MediaType } from '@/types/media';
import {
  MediaReview,
  ReviewRatingFilter,
  ReviewSortOption,
} from '@/types/review';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';

interface ReviewsSectionProps {
  id: number;
  mediaType: MediaType;
  title: string;
}

export default function ReviewsSection({
  id,
  mediaType,
  title,
}: ReviewsSectionProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);

  const {
    reviews,
    aggregate,
    userReview,
    isSupabaseConfigured,
    isLoading,
    isError,
    error,
    refetch,
  } = useTitleReviews(id, mediaType);

  const {
    publishReview,
    editReview,
    removeReview,
    isPublishing,
    isEditing,
    isDeleting,
  } = useReviewMutations(id, mediaType);

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<MediaReview | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<ReviewSortOption>('newest');
  const [ratingFilter, setRatingFilter] = useState<ReviewRatingFilter>('all');

  const visibleReviews = useMemo(
    () => sortAndFilterReviews(reviews, sortBy, ratingFilter),
    [ratingFilter, reviews, sortBy]
  );

  const handleOpenComposer = () => {
    setActionError(null);
    setStatusMessage(null);

    if (!user) {
      navigate('/login', {
        state: {
          from: location,
          notice: `Sign in to write a review for "${title}".`,
        },
      });
      return;
    }

    if (userReview) {
      setEditingReview(userReview);
      setIsComposerOpen(true);
      return;
    }

    setEditingReview(null);
    setIsComposerOpen(true);
  };

  const handleEditReview = (review: MediaReview) => {
    setActionError(null);
    setStatusMessage(null);
    setEditingReview(review);
    setIsComposerOpen(true);
  };

  const handleFormSubmit = async (payload: {
    rating: number;
    title: string | null;
    body: string;
    containsSpoilers: boolean;
  }) => {
    setActionError(null);
    setStatusMessage(null);
    try {
      if (editingReview) {
        await editReview(editingReview.id, payload);
        setStatusMessage('Your review has been updated cleanly.');
      } else {
        await publishReview(payload);
        setStatusMessage('Your review is now live in Community Reviews.');
      }
      setIsComposerOpen(false);
      setEditingReview(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to save your review.'
      );
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setActionError(null);
    setStatusMessage(null);
    try {
      await removeReview(reviewId);
      setIsComposerOpen(false);
      setEditingReview(null);
      setStatusMessage('Your review has been deleted.');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to delete your review.'
      );
    }
  };

  const maxBucketCount = Math.max(
    1,
    ...aggregate.distribution.map((bucket) => bucket.count)
  );

  return (
    <section
      id="reviews-section"
      className="py-12 border-b border-[#6D8795] bg-[#385665]"
      aria-labelledby="community-reviews-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#6D8795]">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-xs font-mono text-[#C4D2D9] uppercase tracking-wider font-bold">
              <Star className="h-3.5 w-3.5 text-[#D4AF37] fill-[#D4AF37]" />
              <span>MEMBER CRITIQUE // COMMUNITY REVIEWS & RATINGS</span>
            </div>
            <h2
              id="community-reviews-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
            >
              Community Reviews
            </h2>
            <p className="text-xs font-sans text-[#E1E9ED]">
              Long-form ratings and written perspectives for {title}. Quick sentiment labels remain available via Cast Verdict above.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenComposer}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#E1E9ED] text-[#304957] font-display text-xs font-extrabold tracking-wider uppercase transition-colors shadow-card cursor-pointer self-start sm:self-auto"
          >
            {userReview ? (
              <>
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Your Review</span>
              </>
            ) : (
              <>
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span>{user ? 'Write a Review' : 'Sign In to Write a Review'}</span>
              </>
            )}
          </button>
        </div>

        {/* Summary & Distribution Card */}
        <div className="bg-white border border-[#DEDFDC] rounded-2xl p-6 shadow-card text-[#202020]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 space-y-2 border-b lg:border-b-0 lg:border-r border-[#EBEBE8] pb-5 lg:pb-0 lg:pr-6">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#686868]">
                CINEVAULT MEMBER SCORE
              </span>
              <div className="flex items-baseline space-x-2">
                <span className="font-display text-4xl font-extrabold text-[#202020]">
                  {aggregate.averageRating !== null
                    ? aggregate.averageRating.toFixed(1)
                    : '—'}
                </span>
                <span className="text-sm font-mono text-[#686868]">/ 10</span>
              </div>
              <p className="text-xs font-mono text-[#686868]">
                {aggregate.totalCount === 0
                  ? 'No member ratings yet'
                  : `Based on ${aggregate.totalCount} ${
                      aggregate.totalCount === 1 ? 'review' : 'reviews'
                    }`}
              </p>

              <div className="flex flex-wrap gap-2 pt-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded bg-[#F0F5F7] border border-[#C4D2D9] text-[#304957] font-bold">
                  Positive (7-10): {aggregate.positiveCount}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#F4F5F3] border border-[#DEDFDC] text-[#555552]">
                  Mixed (4-6): {aggregate.mixedCount}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]">
                  Critical (1-3): {aggregate.criticalCount}
                </span>
              </div>
            </div>

            {/* 10-Point Rating Distribution */}
            <div className="lg:col-span-8 space-y-1.5" aria-label="Rating distribution from 10 to 1">
              {aggregate.distribution.map((bucket) => {
                const widthPercent =
                  aggregate.totalCount > 0
                    ? Math.round((bucket.count / maxBucketCount) * 100)
                    : 0;
                return (
                  <div key={bucket.score} className="flex items-center gap-3 text-xs font-mono">
                    <span className="w-6 text-right font-bold text-[#304957]">
                      {bucket.score}
                    </span>
                    <div className="flex-1 h-2.5 rounded-full bg-[#EBEBE8] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#304957] transition-all duration-300"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-[11px] text-[#686868]">
                      {bucket.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Status / Action Feedback */}
        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="bg-white border border-[#C4D2D9] text-[#304957] rounded-xl px-4 py-3 text-xs font-mono font-bold shadow-subtle"
          >
            {statusMessage}
          </div>
        )}

        {actionError && !isComposerOpen && (
          <div
            role="alert"
            className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-xl px-4 py-3 text-xs font-mono shadow-subtle"
          >
            {actionError}
          </div>
        )}

        {/* Composer */}
        {isComposerOpen && (
          <ReviewForm
            mediaTitle={title}
            initialReview={editingReview}
            isSubmitting={isPublishing || isEditing}
            submitError={actionError}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setIsComposerOpen(false);
              setEditingReview(null);
              setActionError(null);
            }}
          />
        )}

        {/* Feed States */}
        {!isSupabaseConfigured ? (
          <div className="bg-white border border-[#DEDFDC] rounded-2xl p-6 text-center space-y-2 text-[#202020] shadow-card">
            <p className="font-display text-base font-bold">
              Community Reviews Require Supabase Configuration
            </p>
            <p className="text-xs font-sans text-[#686868]">
              Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to load and publish member reviews.
            </p>
          </div>
        ) : isLoading ? (
          <div
            className="space-y-4"
            role="status"
            aria-label="Loading community reviews"
          >
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#DEDFDC] rounded-2xl p-6 space-y-3 animate-pulse shadow-card"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-xl bg-[#E1E9ED]" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 bg-[#E1E9ED] rounded w-40" />
                    <div className="h-3 bg-[#EBEBE8] rounded w-24" />
                  </div>
                </div>
                <div className="h-4 bg-[#E1E9ED] rounded w-2/3" />
                <div className="h-12 bg-[#F4F5F3] rounded w-full" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="bg-white border border-[#DEDFDC] rounded-2xl p-8 text-center space-y-3 text-[#202020] shadow-card"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold">
              Unable to Load Community Reviews
            </h3>
            <p className="text-xs sm:text-sm font-sans text-[#686868] max-w-lg mx-auto">
              {error?.message ||
                'A network or Supabase error prevented retrieving community reviews.'}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#304957] hover:bg-[#20343F] text-white text-xs font-display font-bold uppercase tracking-wider cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Reviews</span>
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white border border-[#DEDFDC] rounded-2xl p-8 text-center space-y-3 text-[#202020] shadow-card">
            <h3 className="font-display text-lg font-bold text-[#202020]">
              No Reviews Published Yet
            </h3>
            <p className="text-xs sm:text-sm font-sans text-[#686868] max-w-md mx-auto">
              Be the first CineVault member to rate and review {title}.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Sorting & Rating Filter Controls */}
            <div className="bg-white border border-[#DEDFDC] rounded-2xl p-4 shadow-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-[#202020]">
              {/* Filter Pills */}
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter community reviews by rating"
              >
                <span className="inline-flex items-center space-x-1 text-[11px] font-mono font-bold text-[#686868] uppercase mr-1">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Filter:</span>
                </span>
                {(
                  [
                    { key: 'all', label: `All (${aggregate.totalCount})` },
                    { key: 'positive', label: `Positive (${aggregate.positiveCount})` },
                    { key: 'mixed', label: `Mixed (${aggregate.mixedCount})` },
                    { key: 'critical', label: `Critical (${aggregate.criticalCount})` },
                  ] as const
                ).map((tab) => {
                  const active = ratingFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setRatingFilter(tab.key)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#304957] border-[#304957] text-white shadow-subtle'
                          : 'bg-[#F8F8F6] hover:bg-[#E1E9ED] border-[#DEDFDC] text-[#304957]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Sort Controls */}
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Sort community reviews"
              >
                <span className="inline-flex items-center space-x-1 text-[11px] font-mono font-bold text-[#686868] uppercase mr-1">
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  <span>Sort:</span>
                </span>
                {(
                  [
                    { key: 'newest', label: 'Newest' },
                    { key: 'highest', label: 'Highest Rated' },
                    { key: 'lowest', label: 'Lowest Rated' },
                  ] as const
                ).map((option) => {
                  const active = sortBy === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setSortBy(option.key)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#304957] border-[#304957] text-white shadow-subtle'
                          : 'bg-[#F8F8F6] hover:bg-[#E1E9ED] border-[#DEDFDC] text-[#304957]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {visibleReviews.length === 0 ? (
              <div className="bg-white border border-[#DEDFDC] rounded-2xl p-8 text-center space-y-3 text-[#202020] shadow-card">
                <p className="font-display text-base font-bold text-[#202020]">
                  No {ratingFilter} reviews match this filter yet.
                </p>
                <button
                  type="button"
                  onClick={() => setRatingFilter('all')}
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-[#304957] hover:bg-[#20343F] text-white text-xs font-mono font-bold uppercase cursor-pointer"
                >
                  Show All Reviews ({aggregate.totalCount})
                </button>
              </div>
            ) : (
              visibleReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  isOwner={Boolean(user && user.id === review.userId)}
                  isDeleting={isDeleting}
                  onEdit={handleEditReview}
                  onDelete={handleDeleteReview}
                />
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
