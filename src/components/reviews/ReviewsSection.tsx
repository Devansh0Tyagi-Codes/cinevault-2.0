import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  const prefersReducedMotion = useReducedMotion();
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
      className="py-12 border-b border-cv-border bg-cv-canvas transition-colors duration-300"
      aria-labelledby="community-reviews-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-cv-border">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-[11px] font-sans font-semibold text-zinc-400 uppercase tracking-[0.16em]">
              <Star className="h-3.5 w-3.5 text-cv-amber fill-cv-amber" />
              <span>Member Critique · Reviews &amp; Ratings</span>
            </div>
            <h2
              id="community-reviews-heading"
              className="font-display text-2xl sm:text-3xl font-semibold text-cv-text tracking-[-0.02em]"
            >
              Community Reviews
            </h2>
            <p className="text-xs font-sans text-cv-text-secondary">
              Long-form ratings and written perspectives for {title}. Quick sentiment labels remain available via Cast Verdict above.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenComposer}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text font-sans text-xs font-semibold tracking-wide transition-colors cursor-pointer self-start sm:self-auto"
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
        <div className="bg-cv-card border border-cv-border rounded-2xl p-6 shadow-cv-card text-cv-text">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 space-y-2 border-b lg:border-b-0 lg:border-r border-cv-border pb-5 lg:pb-0 lg:pr-6">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cv-text-muted">
                CINEVAULT MEMBER SCORE
              </span>
              <div className="flex items-baseline space-x-2">
                <span className="font-sans text-4xl font-semibold tracking-tight text-cv-text tabular-nums">
                  {aggregate.averageRating !== null
                    ? aggregate.averageRating.toFixed(1)
                    : '—'}
                </span>
                <span className="text-sm font-mono text-cv-text-muted">/ 10</span>
              </div>
              <p className="text-xs font-mono text-cv-text-muted">
                {aggregate.totalCount === 0
                  ? 'No member ratings yet'
                  : `Based on ${aggregate.totalCount} ${
                      aggregate.totalCount === 1 ? 'review' : 'reviews'
                    }`}
              </p>

              <div className="flex flex-wrap gap-2 pt-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded bg-emerald-500/12 border border-emerald-500/35 text-emerald-300 font-semibold">
                  Positive (7-10): {aggregate.positiveCount}
                </span>
                <span className="px-2 py-0.5 rounded bg-cv-surface border border-cv-border text-cv-text-secondary">
                  Mixed (4-6): {aggregate.mixedCount}
                </span>
                <span className="px-2 py-0.5 rounded bg-cv-danger/12 border border-cv-danger/35 text-cv-danger-text">
                  Critical (1-3): {aggregate.criticalCount}
                </span>
              </div>
            </div>

            {/* 10-Point OKLCH Chart Rating Distribution */}
            <div className="lg:col-span-8 space-y-1.5" aria-label="Rating distribution from 10 to 1">
              {aggregate.distribution.map((bucket) => {
                const widthPercent =
                  aggregate.totalCount > 0
                    ? Math.round((bucket.count / maxBucketCount) * 100)
                    : 0;
                const barTone =
                  bucket.score >= 8
                    ? 'bg-cv-amber'
                    : bucket.score >= 6
                      ? 'bg-cv-cobalt'
                      : 'bg-zinc-500';
                return (
                  <div key={bucket.score} className="flex items-center gap-3 text-xs font-mono">
                    <span className="w-6 text-right font-semibold text-cv-text-secondary tabular-nums">
                      {bucket.score}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-cv-surface overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barTone} transition-all duration-300`}
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-[11px] text-cv-text-muted tabular-nums">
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
            className="bg-cv-card border border-cv-accent/40 text-cv-accent rounded-xl px-4 py-3 text-xs font-mono font-bold shadow-cv-subtle"
          >
            {statusMessage}
          </div>
        )}

        {actionError && !isComposerOpen && (
          <div
            role="alert"
            className="bg-cv-danger/12 border border-cv-danger/35 text-cv-danger-text rounded-xl px-4 py-3 text-xs font-mono shadow-cv-subtle"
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
          <div className="bg-cv-card border border-cv-border rounded-2xl p-6 text-center space-y-2 text-cv-text shadow-cv-card">
            <p className="font-sans text-base font-bold">
              Community Reviews Require Supabase Configuration
            </p>
            <p className="text-xs font-sans text-cv-text-secondary">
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
                className="bg-cv-card border border-cv-border rounded-2xl p-6 space-y-3 animate-pulse shadow-cv-card"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-xl bg-cv-surface" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 bg-cv-surface rounded w-40" />
                    <div className="h-3 bg-cv-surface/70 rounded w-24" />
                  </div>
                </div>
                <div className="h-4 bg-cv-surface rounded w-2/3" />
                <div className="h-12 bg-cv-surface/70 rounded w-full" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="bg-cv-card border border-cv-border rounded-2xl p-8 text-center space-y-3 text-cv-text shadow-cv-card"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-cv-danger/12 text-cv-danger-text border border-cv-danger/35">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="font-sans text-lg font-semibold text-cv-text">
              Unable to Load Community Reviews
            </h3>
            <p className="text-xs sm:text-sm font-sans text-cv-text-secondary max-w-lg mx-auto">
              {error?.message ||
                'A network or Supabase error prevented retrieving community reviews.'}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text text-xs font-sans font-bold uppercase tracking-wider cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Reviews</span>
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-cv-card border border-cv-border rounded-2xl p-8 text-center space-y-3 text-cv-text shadow-cv-card">
            <h3 className="font-sans text-lg font-semibold text-cv-text">
              No Reviews Published Yet
            </h3>
            <p className="text-xs sm:text-sm font-sans text-cv-text-secondary max-w-md mx-auto">
              Be the first CineVault member to rate and review {title}.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Sorting & Rating Filter Controls */}
            <div className="bg-cv-card border border-cv-border rounded-2xl p-4 shadow-cv-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-cv-text">
              {/* Filter Pills */}
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter community reviews by rating"
              >
                <span className="inline-flex items-center space-x-1 text-[11px] font-mono text-cv-text-muted uppercase mr-1">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-cv-text-secondary" />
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
                      className={`relative px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'border-cv-btn-primary text-cv-btn-primary-text'
                          : 'bg-cv-surface hover:bg-cv-surface-hover border-cv-border text-cv-text-secondary hover:text-cv-text'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={prefersReducedMotion ? undefined : 'reviews-filter-pill'}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-[7px] bg-cv-btn-primary shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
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
                <span className="inline-flex items-center space-x-1 text-[11px] font-mono text-cv-text-muted uppercase mr-1">
                  <ArrowUpDown className="h-3.5 w-3.5 text-cv-text-secondary" />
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
                      className={`relative px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'border-cv-btn-primary text-cv-btn-primary-text'
                          : 'bg-cv-surface hover:bg-cv-surface-hover border-cv-border text-cv-text-secondary hover:text-cv-text'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={prefersReducedMotion ? undefined : 'reviews-sort-pill'}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-[7px] bg-cv-btn-primary shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {visibleReviews.length === 0 ? (
              <div className="bg-cv-card border border-cv-border rounded-2xl p-8 text-center space-y-3 text-cv-text shadow-cv-card">
                <p className="font-sans text-base font-medium text-cv-text">
                  No {ratingFilter} reviews match this filter yet.
                </p>
                <button
                  type="button"
                  onClick={() => setRatingFilter('all')}
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text text-xs font-mono font-bold uppercase cursor-pointer"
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
