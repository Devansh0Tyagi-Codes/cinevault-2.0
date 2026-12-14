import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, Check, Loader2, ShieldAlert, Star, X } from 'lucide-react';
import {
  REVIEW_BODY_MAX_LENGTH,
  REVIEW_BODY_MIN_LENGTH,
  REVIEW_TITLE_MAX_LENGTH,
  validateReviewInput,
} from '@/services/supabase/reviews';
import { MediaReview } from '@/types/review';

interface ReviewFormProps {
  mediaTitle: string;
  initialReview?: MediaReview | null;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: (payload: {
    rating: number;
    title: string | null;
    body: string;
    containsSpoilers: boolean;
  }) => Promise<void>;
  onCancel: () => void;
}

export default function ReviewForm({
  mediaTitle,
  initialReview = null,
  isSubmitting,
  submitError,
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  const isEditing = Boolean(initialReview);

  const [rating, setRating] = useState<number>(initialReview?.rating ?? 8);
  const [title, setTitle] = useState<string>(initialReview?.title ?? '');
  const [body, setBody] = useState<string>(initialReview?.body ?? '');
  const [containsSpoilers, setContainsSpoilers] = useState<boolean>(
    initialReview?.containsSpoilers ?? false
  );
  const [fieldErrors, setFieldErrors] = useState<{
    rating?: string;
    title?: string;
    body?: string;
  }>({});

  useEffect(() => {
    setRating(initialReview?.rating ?? 8);
    setTitle(initialReview?.title ?? '');
    setBody(initialReview?.body ?? '');
    setContainsSpoilers(initialReview?.containsSpoilers ?? false);
    setFieldErrors({});
  }, [initialReview]);

  const trimmedLength = body.trim().length;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validation = validateReviewInput({
      rating,
      title,
      body,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    await onSubmit({
      rating,
      title: title.trim() || null,
      body: body.trim(),
      containsSpoilers,
    });
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      noValidate
      className="bg-white border border-[#DEDFDC] rounded-2xl p-5 sm:p-6 shadow-card space-y-5 text-[#202020]"
      aria-label={isEditing ? `Edit your review for ${mediaTitle}` : `Write a review for ${mediaTitle}`}
    >
      <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#EBEBE8]">
        <div>
          <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#304957]">
            {isEditing ? 'EDIT MEMBER REVIEW' : 'NEW MEMBER REVIEW'}
          </p>
          <h3 className="font-display text-lg font-bold text-[#202020] mt-0.5">
            {isEditing ? `Update Your Take on ${mediaTitle}` : `Review ${mediaTitle}`}
          </h3>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 rounded-lg text-[#686868] hover:text-[#202020] hover:bg-[#F4F5F3] transition-colors cursor-pointer"
          aria-label="Close review form"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 flex items-start space-x-2.5 text-xs text-[#991B1B]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Rating Picker (1-10) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#304957]">
            Your Rating
          </span>
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-[#F8F8F6] border border-[#DEDFDC] text-xs font-mono font-bold text-[#202020]">
            <Star className="h-3.5 w-3.5 text-[#D4AF37] fill-[#D4AF37]" />
            <span>{rating} / 10</span>
          </span>
        </div>

        <div
          className="grid grid-cols-5 sm:grid-cols-10 gap-1.5"
          role="group"
          aria-label="Select rating from 1 to 10"
        >
          {Array.from({ length: 10 }, (_, idx) => idx + 1).map((score) => {
            const active = rating === score;
            return (
              <button
                key={score}
                type="button"
                onClick={() => {
                  setRating(score);
                  if (fieldErrors.rating) {
                    setFieldErrors((prev) => ({ ...prev, rating: undefined }));
                  }
                }}
                aria-pressed={active}
                aria-label={`Rate ${score} out of 10`}
                className={`py-2 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#304957] border-[#304957] text-white shadow-subtle'
                    : 'bg-[#F8F8F6] hover:bg-[#E1E9ED] border-[#DEDFDC] text-[#304957]'
                }`}
              >
                {score}
              </button>
            );
          })}
        </div>

        {fieldErrors.rating && (
          <p className="text-xs text-[#991B1B] font-sans">{fieldErrors.rating}</p>
        )}
      </div>

      {/* Optional Headline */}
      <div className="space-y-1.5">
        <label
          htmlFor="review-headline"
          className="block text-xs font-mono font-bold uppercase tracking-wider text-[#304957]"
        >
          Review Headline (Optional)
        </label>
        <input
          id="review-headline"
          name="title"
          type="text"
          maxLength={REVIEW_TITLE_MAX_LENGTH}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (fieldErrors.title) {
              setFieldErrors((prev) => ({ ...prev, title: undefined }));
            }
          }}
          placeholder="Summarize your perspective in one line"
          aria-invalid={Boolean(fieldErrors.title)}
          className="w-full px-3.5 py-2.5 text-sm font-sans bg-[#F8F8F6] focus:bg-white border border-[#DEDFDC] focus:border-[#304957] rounded-lg text-[#202020] placeholder:text-[#929292] focus:outline-none transition-colors"
        />
        {fieldErrors.title && (
          <p className="text-xs text-[#991B1B] font-sans">{fieldErrors.title}</p>
        )}
      </div>

      {/* Review Body */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="review-body"
            className="block text-xs font-mono font-bold uppercase tracking-wider text-[#304957]"
          >
            Your Review
          </label>
          <span className="text-[11px] font-mono text-[#686868]">
            {trimmedLength} / {REVIEW_BODY_MAX_LENGTH} chars (min {REVIEW_BODY_MIN_LENGTH})
          </span>
        </div>

        <textarea
          id="review-body"
          name="body"
          rows={4}
          maxLength={REVIEW_BODY_MAX_LENGTH}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (fieldErrors.body) {
              setFieldErrors((prev) => ({ ...prev, body: undefined }));
            }
          }}
          placeholder="Share your critique of direction, performances, pacing, or cinematography..."
          aria-invalid={Boolean(fieldErrors.body)}
          aria-describedby={fieldErrors.body ? 'review-body-error' : undefined}
          className="w-full px-3.5 py-2.5 text-sm font-sans bg-[#F8F8F6] focus:bg-white border border-[#DEDFDC] focus:border-[#304957] rounded-lg text-[#202020] placeholder:text-[#929292] focus:outline-none transition-colors resize-y"
        />

        {fieldErrors.body && (
          <p id="review-body-error" className="text-xs text-[#991B1B] font-sans">
            {fieldErrors.body}
          </p>
        )}
      </div>

      {/* Spoiler Flag */}
      <label
        htmlFor="review-spoiler-checkbox"
        className="flex items-start space-x-2.5 p-3 rounded-xl bg-[#F8F8F6] border border-[#DEDFDC] cursor-pointer hover:border-[#6D8795] transition-colors"
      >
        <input
          id="review-spoiler-checkbox"
          type="checkbox"
          checked={containsSpoilers}
          onChange={(e) => setContainsSpoilers(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#6D8795] text-[#304957] focus:ring-[#304957]"
        />
        <span className="space-y-0.5">
          <span className="flex items-center space-x-1.5 text-xs font-mono font-bold text-[#304957] uppercase">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Contains Plot Spoilers</span>
          </span>
          <span className="block text-xs font-sans text-[#686868]">
            Hides review text behind a reveal toggle so visitors can avoid spoilers.
          </span>
        </span>
      </label>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#EBEBE8]">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2.5 rounded-xl bg-[#F4F5F3] hover:bg-[#E1E9ED] border border-[#DEDFDC] text-xs font-display font-bold tracking-wider text-[#304957] uppercase transition-colors cursor-pointer disabled:opacity-60"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#304957] hover:bg-[#20343F] text-white text-xs font-display font-bold tracking-wider uppercase transition-colors shadow-subtle cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>{isEditing ? 'Saving...' : 'Publishing...'}</span>
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>{isEditing ? 'Save Changes' : 'Publish Review'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
