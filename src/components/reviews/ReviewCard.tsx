import { useState } from 'react';
import { Edit3, Eye, EyeOff, Loader2, ShieldAlert, Star, Trash2 } from 'lucide-react';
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
      className="bg-white border border-[#DEDFDC] rounded-2xl p-5 sm:p-6 shadow-card space-y-3.5 text-[#202020]"
      aria-label={`Review by ${review.authorName}`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="h-10 w-10 rounded-xl overflow-hidden bg-[#304957] border border-[#DEDFDC] flex items-center justify-center text-white font-display text-sm font-bold shrink-0">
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
              <span className="font-display text-sm font-bold text-[#202020] truncate">
                {review.authorName}
              </span>
              {isOwner && (
                <span className="px-2 py-0.5 rounded bg-[#E1E9ED] border border-[#C4D2D9] text-[10px] font-mono font-bold uppercase tracking-wider text-[#304957]">
                  Your Review
                </span>
              )}
              {review.containsSpoilers && (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-[#F4F5F3] border border-[#DEDFDC] text-[10px] font-mono font-bold uppercase tracking-wider text-[#304957]">
                  <ShieldAlert className="h-3 w-3" />
                  <span>Spoilers</span>
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-[#686868]">
              {formattedDate}
              {wasEdited ? ' • Edited' : ''}
            </p>
          </div>
        </div>

        {/* Rating Badge */}
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-[#F8F8F6] border border-[#DEDFDC] text-xs font-mono font-bold text-[#202020] shrink-0">
          <Star className="h-3.5 w-3.5 text-[#D4AF37] fill-[#D4AF37]" />
          <span>{review.rating}/10</span>
        </div>
      </div>

      {/* Review Content (with spoiler guard when flagged) */}
      {review.containsSpoilers && !isSpoilerRevealed ? (
        <div
          className="rounded-xl bg-[#F4F5F3] border border-[#DEDFDC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          role="region"
          aria-label="Spoiler warning"
        >
          <div className="flex items-start space-x-2.5">
            <ShieldAlert className="h-4 w-4 text-[#304957] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-xs font-mono font-bold text-[#304957] uppercase">
                Spoiler Warning
              </p>
              <p className="text-xs font-sans text-[#686868]">
                This review discusses key plot details{review.title ? ` (“${review.title}”)` : ''}.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSpoilerRevealed(true)}
            aria-expanded={false}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#304957] hover:bg-[#20343F] text-white text-xs font-mono font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Reveal Spoiler</span>
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          {review.title && (
            <h3 className="font-display text-base font-bold text-[#202020]">
              {review.title}
            </h3>
          )}
          <p className="font-sans text-sm text-[#4A4A4A] leading-relaxed whitespace-pre-line">
            {review.body}
          </p>
          {review.containsSpoilers && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsSpoilerRevealed(false)}
                aria-expanded={true}
                className="inline-flex items-center space-x-1.5 text-[11px] font-mono font-bold text-[#304957] hover:text-[#20343F] underline underline-offset-2 cursor-pointer"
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
        <div className="pt-3 border-t border-[#EBEBE8] flex flex-wrap items-center justify-between gap-3">
          {confirmingDelete ? (
            <div className="flex flex-wrap items-center gap-2 w-full justify-between bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
              <span className="text-xs font-mono font-bold text-[#991B1B]">
                Delete this review permanently?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={isDeleting}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#DEDFDC] text-xs font-mono font-bold text-[#304957] hover:bg-[#F4F5F3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmDelete()}
                  disabled={isDeleting}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-mono font-bold cursor-pointer disabled:opacity-60"
                >
                  {isDeleting ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                  <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => onEdit(review)}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#F4F5F3] hover:bg-[#E1E9ED] border border-[#DEDFDC] text-xs font-mono font-bold text-[#304957] transition-colors cursor-pointer"
                aria-label="Edit your review"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#FEF2F2] border border-[#DEDFDC] hover:border-[#FECACA] text-xs font-mono font-bold text-[#686868] hover:text-[#991B1B] transition-colors cursor-pointer"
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
