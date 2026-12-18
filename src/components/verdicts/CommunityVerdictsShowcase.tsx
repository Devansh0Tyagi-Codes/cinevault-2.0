import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, MessageSquare, Sparkles, Star } from 'lucide-react';
import { useRecentCommunityReviews } from '@/hooks/useReviews';
import { useVerdictStore } from '@/stores/verdict-store';
import { VERDICT_PRESETS } from '@/types/verdict';
import SectionHeader from '@/components/home/SectionHeader';
import VerdictBreakdown from './VerdictBreakdown';
import { MagneticButton } from '@/components/motion';

const FEATURED_CASES = [
  { tmdbId: 693134, mediaType: 'movie' as const, title: 'Dune: Part Two', year: '2024' },
  { tmdbId: 872585, mediaType: 'movie' as const, title: 'Oppenheimer', year: '2023' },
  { tmdbId: 126308, mediaType: 'tv' as const, title: 'Shōgun', year: '2024' },
];

export default function CommunityVerdictsShowcase() {
  const { getRecentVerdicts, getSummary, openVerdictModal } = useVerdictStore();
  const recentVerdicts = getRecentVerdicts(5);
  const {
    reviews: recentReviews,
    isSupabaseConfigured,
    isLoading: isReviewsLoading,
  } = useRecentCommunityReviews(3);
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});

  return (
    <section
      id="verdicts"
      className="scroll-mt-16 py-12 sm:py-16 border-b border-cv-border bg-cv-canvas transition-colors duration-300"
      aria-labelledby="community-verdicts-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader
          kicker="Community Consensus · Reviews & Verdicts"
          title="Community Verdicts"
          titleId="community-verdicts-title"
          subtitle="Definitive one-phrase viewer consensus alongside recent member reviews and 1–10 ratings."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (7 cols): Title Consensus Breakdowns */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-cv-accent flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-cv-accent" />
              <span>Featured Title Consensus</span>
            </h3>

            <div className="space-y-4">
              {FEATURED_CASES.map((film) => {
                const summary = getSummary(film.tmdbId, film.mediaType);

                return (
                  <div
                    key={film.tmdbId}
                    className="p-5 rounded-xl bg-cv-card border border-cv-border hover:border-cv-accent/60 space-y-4 transition-colors text-cv-text shadow-cv-subtle"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <h4>
                          <Link
                            to={`/${film.mediaType}/${film.tmdbId}`}
                            className="font-editorial text-xl font-medium text-cv-text hover:text-cv-accent transition-colors"
                          >
                            {film.title}{' '}
                            <span className="font-sans text-xs text-cv-text-muted font-normal tabular-nums">
                              ({film.year})
                            </span>
                          </Link>
                        </h4>
                        <p className="text-xs font-sans text-cv-text-secondary">
                          Consensus:{' '}
                          <strong className="text-cv-text">{summary.topVerdict}</strong>{' '}
                          <span className="text-cv-text-muted tabular-nums">
                            ({summary.topVerdictPercentage}% of {summary.totalVerdicts}{' '}
                            {summary.totalVerdicts === 1 ? 'verdict' : 'verdicts'})
                          </span>
                        </p>
                      </div>

                      <MagneticButton strength={5}>
                        <button
                          type="button"
                          onClick={() =>
                            openVerdictModal({
                              tmdbId: film.tmdbId,
                              mediaType: film.mediaType,
                              mediaTitle: film.title,
                            })
                          }
                          className="group/verdict-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cv-surface hover:bg-cv-btn-primary border border-cv-accent/45 hover:border-cv-btn-primary text-xs font-sans font-semibold text-cv-text hover:text-cv-btn-primary-text hover:shadow-[0_0_16px_-4px_rgba(245,196,81,0.45)] transition-all cursor-pointer self-start sm:self-auto shrink-0"
                        >
                          <Sparkles className="h-3 w-3 text-cv-accent group-hover/verdict-cta:text-cv-btn-primary-text transition-colors" />
                          <span>{summary.userVerdict ? `Edit: ${summary.userVerdict.verdict}` : '+ Cast Verdict'}</span>
                        </button>
                      </MagneticButton>
                    </div>

                    <VerdictBreakdown
                      breakdown={summary.breakdown}
                      totalVerdicts={summary.totalVerdicts}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (5 cols): M7 Member Reviews + Recent Verdicts Feed */}
          <div className="lg:col-span-5 space-y-6">
            {/* M7 Written Community Reviews Preview */}
            <div className="space-y-3">
              <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-cv-accent flex items-center gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-cv-accent" />
                <span>Latest Member Reviews</span>
              </h3>

              {isReviewsLoading ? (
                <div className="p-5 rounded-xl bg-cv-card border border-cv-border space-y-3 animate-pulse">
                  <div className="h-4 w-2/3 bg-cv-surface rounded" />
                  <div className="h-3 w-full bg-cv-surface rounded" />
                </div>
              ) : recentReviews.length > 0 ? (
                <div className="space-y-3">
                  {recentReviews.map((review) => {
                    const isMasked =
                      review.containsSpoilers && !revealedSpoilers[review.id];

                    return (
                      <article
                        key={review.id}
                        className="p-4 rounded-xl bg-cv-card border border-cv-border space-y-2 text-cv-text shadow-cv-subtle"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-sans text-xs font-semibold text-cv-text truncate">
                              {review.authorName}
                            </span>
                            <span className="text-[11px] font-sans text-cv-text-muted shrink-0">
                              {new Date(review.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cv-surface border border-cv-border text-cv-text text-[11px] font-sans font-semibold tabular-nums shrink-0">
                            <Star className="h-3 w-3 text-cv-accent fill-cv-accent" />
                            <span>{review.rating}/10</span>
                          </span>
                        </div>

                        {review.title && (
                          <h4 className="font-editorial text-base font-medium text-cv-text leading-snug">
                            {review.title}
                          </h4>
                        )}

                        {isMasked ? (
                          <div className="p-2.5 rounded-lg bg-cv-surface border border-cv-border flex items-center justify-between gap-2">
                            <span className="text-xs font-sans text-cv-text-muted">
                              Contains plot spoilers
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedSpoilers((prev) => ({
                                  ...prev,
                                  [review.id]: true,
                                }))
                              }
                              className="inline-flex items-center gap-1 text-xs font-sans font-medium text-cv-text hover:text-cv-accent cursor-pointer"
                            >
                              <Eye className="h-3 w-3" />
                              <span>Reveal</span>
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs font-sans text-cv-text-secondary leading-relaxed line-clamp-3">
                            {review.body}
                          </p>
                        )}

                        <div className="pt-1">
                          <Link
                            to={`/${review.mediaType}/${review.tmdbId}`}
                            className="text-[11px] font-sans font-semibold text-cv-accent hover:text-cv-accent-hover underline underline-offset-2"
                          >
                            Read discussion on title page →
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-cv-card border border-cv-border text-xs font-sans text-cv-text-secondary leading-relaxed">
                  {isSupabaseConfigured
                    ? 'No written member reviews published yet. Open any film or series detail page to share the first review.'
                    : 'Member reviews synchronize with Supabase when configured. Open any title detail page to read and rate films.'}
                </div>
              )}
            </div>

            {/* Recent Verdicts Feed */}
            <div className="space-y-3">
              <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-cv-accent">
                Recent Verdict Tags
              </h3>

              <div className="p-4 rounded-xl bg-cv-card border border-cv-border divide-y divide-cv-border text-cv-text shadow-cv-subtle">
                {recentVerdicts.map((v) => {
                  const preset = VERDICT_PRESETS.find((p) => p.tag === v.verdict) || {
                    color: 'text-cv-text',
                    bg: 'bg-cv-surface',
                    border: 'border-cv-border',
                  };

                  return (
                    <div
                      key={v.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center flex-wrap gap-x-1.5 text-xs font-sans">
                          <span className="font-semibold text-cv-text">
                            {v.displayName}
                          </span>
                          <span className="text-cv-text-muted">on</span>
                          <Link
                            to={`/${v.mediaType}/${v.tmdbId}`}
                            className="font-medium text-cv-text hover:text-cv-accent underline-offset-2 hover:underline truncate"
                          >
                            {v.mediaTitle}
                          </Link>
                        </div>
                        <p className="text-[11px] font-sans text-cv-text-muted">
                          {new Date(v.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-sans font-medium border shrink-0 ${preset.bg} ${preset.border} ${preset.color}`}
                      >
                        {v.verdict}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
