import { useState } from 'react';
import { Edit3, Eye, EyeOff, ShieldAlert, Star, Trash2 } from 'lucide-react';
import { HoldToConfirmButton } from '@/components/motion';
import { MediaReview } from '@/types/review';

interface ReviewCardProps {
  review: MediaReview;
  isOwner: boolean;
  isDeleting: boolean;
  onEdit: (review: MediaReview) => void;
  onDelete: (reviewId: string) => Promise<void>;
}

export default function ReviewCard({
  review,
  isOwner,
  isDeleting,
  onEdit,
  onDelete,
}: ReviewCardProps) {
  const [brokenAvatar, setBrokenAvatar] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isSpoilerRevealed, setIsSpoilerRevealed] = useState(false);

  const initial = review.authorName.trim().charAt(0).toUpperCase() || 'C';
  const wasEdited =
    Boolean(review.updatedAt) &&
    review.updatedAt !== review.createdAt &&
    Math.abs(
      new Date(review.updatedAt).getTime() - new Date(review.createdAt).getTime()
    ) > 1000;

  const formattedDate = new Date(review.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handleConfirmDelete = async () => {
    await onDelete(review.id);
    setConfirmingDelete(false);
  };

  return (
    <article
      className="bg-cv-card border border-cv-border rounded-2xl p-5 sm:p-6 shadow-cv-card space-y-3.5 text-cv-text transition-colors"
      aria-label={`Review by ${review.authorName}`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="h-10 w-10 rounded-xl overflow-hidden bg-cv-btn-primary border border-cv-border flex items-center justify-center text-cv-btn-primary-text font-editorial text-sm font-medium shrink-0">
            {!brokenAvatar && review.authorAvatarUrl ? (
              <img
                src={review.authorAvatarUrl}
                alt={`${review.authorName} avatar`}
                onError={() => setBrokenAvatar(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initial}</span>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-sans text-sm font-bold text-cv-text truncate">
                {review.authorName}
              </span>
              {isOwner && (
                <span className="px-2 py-0.5 rounded bg-cv-accent/15 border border-cv-accent/35 text-[10px] font-mono font-bold uppercase tracking-wider text-cv-accent">
                  Your Review
                </span>
              )}
              {review.containsSpoilers && (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-cv-danger/12 border border-cv-danger/35 text-[10px] font-mono font-bold uppercase tracking-wider text-cv-danger-text">
                  <ShieldAlert className="h-3 w-3" />
                  <span>Spoilers</span>
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-cv-text-muted">
              {formattedDate}
              {wasEdited ? ' • Edited' : ''}
            </p>
          </div>
        </div>

        {/* Rating Badge */}
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-cv-surface border border-cv-border text-xs font-mono font-bold text-cv-text shrink-0">
          <Star className="h-3.5 w-3.5 text-cv-accent fill-cv-accent" />
          <span>{review.rating}/10</span>
        </div>
      </div>

      {/* Review Content (with spoiler guard when flagged) */}
      {review.containsSpoilers && !isSpoilerRevealed ? (
        <div
          className="rounded-xl bg-cv-surface border border-cv-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          role="region"
          aria-label="Spoiler warning"
        >
          <div className="flex items-start space-x-2.5">
            <ShieldAlert className="h-4 w-4 text-cv-accent shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-xs font-mono font-bold text-cv-text uppercase">
                Spoiler Warning
              </p>
              <p className="text-xs font-sans text-cv-text-secondary">
                This review discusses key plot details{review.title ? ` (“${review.title}”)` : ''}.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSpoilerRevealed(true)}
            aria-expanded={false}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-cv-btn-primary hover:bg-cv-btn-primary-hover text-cv-btn-primary-text text-xs font-mono font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Reveal Spoiler</span>
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          {review.title && (
            <h3 className="font-editorial text-lg font-medium text-cv-text">
              {review.title}
            </h3>
          )}
          <p className="font-sans text-sm text-cv-text-secondary leading-relaxed whitespace-pre-line">
            {review.body}
          </p>
          {review.containsSpoilers && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsSpoilerRevealed(false)}
                aria-expanded={true}
                className="inline-flex items-center space-x-1.5 text-[11px] font-mono font-bold text-cv-accent hover:text-cv-accent-hover underline underline-offset-2 cursor-pointer"
              >
                <EyeOff className="h-3 w-3" />
                <span>Hide Spoiler</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Owner Actions */}
      {isOwner && (
        <div className="pt-3 border-t border-cv-border flex flex-wrap items-center justify-between gap-3">
          {confirmingDelete ? (
            <div className="flex flex-wrap items-center gap-2 w-full justify-between bg-cv-danger/12 border border-cv-danger/35 rounded-xl px-3.5 py-2.5">
              <span className="text-xs font-mono font-bold text-cv-danger-text">
                Delete this review permanently?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={isDeleting}
                  className="px-3 py-1.5 rounded-lg bg-cv-card border border-cv-border text-xs font-mono font-bold text-cv-text hover:bg-cv-surface cursor-pointer"
                >
                  Cancel
                </button>
                <HoldToConfirmButton
                  onConfirm={handleConfirmDelete}
                  label="Hold to Confirm Delete"
                  holdingLabel="Keep holding..."
                  completedLabel="Deleted"
                  holdDurationMs={700}
                  isProcessing={isDeleting}
                  ariaLabel="Confirm Delete"
                  icon={<Trash2 className="h-3 w-3" />}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => onEdit(review)}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-xs font-mono font-bold text-cv-text transition-colors cursor-pointer"
                aria-label="Edit your review"
              >
                <Edit3 className="h-3.5 w-3.5 text-cv-accent" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cv-surface hover:bg-cv-danger/12 border border-cv-border hover:border-cv-danger/40 text-xs font-mono font-bold text-cv-text-muted hover:text-cv-danger-text transition-colors cursor-pointer"
                aria-label="Delete your review"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
