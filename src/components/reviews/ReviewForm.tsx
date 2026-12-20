import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, ShieldAlert, Star, X } from 'lucide-react';
import { ProgressActionButton, SquashToggle } from '@/components/motion';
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
      className="bg-cv-card border border-cv-border rounded-2xl p-5 sm:p-6 shadow-cv-card space-y-5 text-cv-text"
      aria-label={isEditing ? `Edit your review for ${mediaTitle}` : `Write a review for ${mediaTitle}`}
    >
      <div className="flex items-start justify-between gap-4 pb-3 border-b border-cv-border">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-cv-text-muted">
            {isEditing ? 'EDIT MEMBER REVIEW' : 'NEW MEMBER REVIEW'}
          </p>
          <h3 className="font-sans text-lg font-semibold text-cv-text mt-0.5">
            {isEditing ? `Update Your Take on ${mediaTitle}` : `Review ${mediaTitle}`}
          </h3>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 rounded-lg text-cv-text-muted hover:text-cv-text hover:bg-cv-surface transition-colors cursor-pointer"
          aria-label="Close review form"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-xl bg-cv-danger/12 border border-cv-danger/35 p-3.5 flex items-start space-x-2.5 text-xs text-cv-danger-text"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Rating Picker (1-10) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-medium uppercase tracking-wider text-cv-text-secondary">
            Your Rating
          </span>
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-cv-surface border border-cv-border text-xs font-mono font-semibold text-cv-text">
            <Star className="h-3.5 w-3.5 text-cv-amber fill-cv-amber" />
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
                    ? 'bg-cv-btn-primary border-cv-btn-primary text-cv-btn-primary-text shadow-sm'
                    : 'bg-cv-surface hover:bg-cv-surface-hover border-cv-border text-cv-text-secondary hover:text-cv-text'
                }`}
              >
                {score}
              </button>
            );
          })}
        </div>

        {fieldErrors.rating && (
          <p className="text-xs text-cv-danger-text font-sans">{fieldErrors.rating}</p>
        )}
      </div>

      {/* Optional Headline */}
      <div className="space-y-1.5">
        <label
          htmlFor="review-headline"
          className="block text-xs font-mono font-medium uppercase tracking-wider text-cv-text-secondary"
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
          className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-canvas border border-cv-border-strong focus:border-cv-ring rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
        />
        {fieldErrors.title && (
          <p className="text-xs text-cv-danger-text font-sans">{fieldErrors.title}</p>
        )}
      </div>

      {/* Review Body */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="review-body"
            className="block text-xs font-mono font-medium uppercase tracking-wider text-cv-text-secondary"
          >
            Your Review
          </label>
          <span className="text-[11px] font-mono text-cv-text-muted">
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
          className="w-full px-3.5 py-2.5 text-sm font-sans bg-cv-canvas border border-cv-border-strong focus:border-cv-ring rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors resize-y"
        />

        {fieldErrors.body && (
          <p id="review-body-error" className="text-xs text-cv-danger-text font-sans">
            {fieldErrors.body}
          </p>
        )}
      </div>

      {/* Spoiler Flag (#1 Toggle squash) */}
      <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-cv-surface border border-cv-border hover:border-cv-border-strong transition-colors">
        <div className="space-y-0.5 min-w-0">
          <span className="flex items-center space-x-1.5 text-xs font-mono font-semibold text-cv-text uppercase">
            <ShieldAlert className="h-3.5 w-3.5 text-cv-amber" />
            <span>Contains Plot Spoilers</span>
          </span>
          <span className="block text-xs font-sans text-cv-text-secondary">
            Hides review text behind a reveal toggle so visitors can avoid spoilers.
          </span>
        </div>
        <SquashToggle
          id="review-spoiler-checkbox"
          checked={containsSpoilers}
          onChange={setContainsSpoilers}
          ariaLabel="Contains Plot Spoilers"
          size="md"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-cv-border">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2.5 rounded-xl bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-xs font-sans font-bold tracking-wider text-cv-text uppercase transition-colors cursor-pointer disabled:opacity-60"
        >
          Cancel
        </button>

        <ProgressActionButton
          type="submit"
          status={isSubmitting ? 'loading' : 'idle'}
          idleLabel={isEditing ? 'Save Changes' : 'Publish Review'}
          loadingLabel={isEditing ? 'Saving...' : 'Publishing...'}
          disabled={isSubmitting}
          className="px-5 py-2.5 text-xs font-sans font-bold tracking-wider uppercase"
        />
      </div>
    </form>
  );
}
