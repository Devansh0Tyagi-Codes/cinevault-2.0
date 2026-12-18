import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, Sparkles, Trash2, CheckCircle2, AlertCircle, Gauge } from 'lucide-react';
import { useVerdictStore } from '@/stores/verdict-store';
import { VERDICT_PRESETS } from '@/types/verdict';
import VerdictBreakdown from './VerdictBreakdown';

export default function VerdictModal() {
  const prefersReducedMotion = useReducedMotion();
  const { modalTarget, closeVerdictModal, submitVerdict, deleteVerdict, getSummary } =
    useVerdictStore();
  const [selectedVerdict, setSelectedVerdict] = useState<string>('');
  const [hoveredPreset, setHoveredPreset] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const summary = modalTarget ? getSummary(modalTarget.tmdbId, modalTarget.mediaType) : null;
  const existingUserVerdict = summary?.userVerdict;

  useEffect(() => {
    if (existingUserVerdict) {
      setSelectedVerdict(existingUserVerdict.verdict);
      if (!VERDICT_PRESETS.some((p) => p.tag === existingUserVerdict.verdict)) {
        setCustomInput(existingUserVerdict.verdict);
      }
    } else {
      setSelectedVerdict('');
      setCustomInput('');
    }
    setHoveredPreset(null);
    setErrorMsg(null);
  }, [existingUserVerdict, modalTarget]);

  useEffect(() => {
    if (!modalTarget) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeVerdictModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeVerdictModal, modalTarget]);

  if (!modalTarget) return null;

  const handlePresetSelect = (preset: string) => {
    setSelectedVerdict(preset);
    setCustomInput('');
    setErrorMsg(null);
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomInput(val);
    setSelectedVerdict(val);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const verdictToSubmit = selectedVerdict.trim();

    if (verdictToSubmit.length < 2 || verdictToSubmit.length > 30) {
      setErrorMsg('Verdict must be between 2 and 30 characters.');
      return;
    }

    const result = submitVerdict({
      tmdbId: modalTarget.tmdbId,
      mediaType: modalTarget.mediaType,
      mediaTitle: modalTarget.mediaTitle,
      verdict: verdictToSubmit,
    });

    if (!result.success) {
      setErrorMsg(result.error || 'Failed to submit verdict.');
    }
  };

  const handleDelete = () => {
    deleteVerdict(modalTarget.tmdbId, modalTarget.mediaType);
  };

  const previewTag = hoveredPreset || selectedVerdict.trim() || summary?.topVerdict || 'Pick a vibe';
  const previewPreset = VERDICT_PRESETS.find((p) => p.tag === previewTag);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cv-overlay/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verdict-modal-title"
      onClick={closeVerdictModal}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-2xl bg-cv-card-elevated border border-cv-border-strong p-6 shadow-cv-elevated space-y-5 text-cv-text"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-cv-border">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-cv-accent uppercase tracking-wider font-bold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>THE COMMUNITY VERDICT</span>
            </div>
            <h3
              id="verdict-modal-title"
              className="font-editorial text-2xl font-medium text-cv-text mt-1"
            >
              {modalTarget.mediaTitle}
            </h3>
            <p className="text-xs text-cv-text-muted font-mono uppercase mt-0.5">
              TMDB #{modalTarget.tmdbId} • {modalTarget.mediaType}
            </p>
          </div>

          <button
            type="button"
            onClick={closeVerdictModal}
            className="p-1.5 rounded-full text-cv-text-muted hover:text-cv-text hover:bg-cv-surface transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent"
            aria-label="Close verdict modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Interactive Verdict Meter Preview Strip */}
        <div className="rounded-xl bg-cv-surface border border-cv-border px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Gauge className="h-4 w-4 text-cv-accent shrink-0" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-cv-text-muted">
              {hoveredPreset ? 'Previewing:' : selectedVerdict.trim() ? 'Selected Meter:' : 'Audience Pulse:'}
            </span>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition-all ${
              previewPreset
                ? `${previewPreset.bg} ${previewPreset.border} ${previewPreset.color}`
                : 'bg-cv-accent/15 border-cv-accent/40 text-cv-accent'
            }`}
          >
            {previewTag}
          </span>
        </div>

        {/* Existing Verdict Alert */}
        {existingUserVerdict && (
          <div className="p-3 rounded-xl bg-cv-success/12 border border-cv-success/30 flex items-center justify-between text-xs font-mono text-cv-success-text">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                Your active verdict: <strong>{existingUserVerdict.verdict}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={handleDelete}
              className="text-cv-text-muted hover:text-cv-danger-text flex items-center space-x-1 cursor-pointer transition-colors"
              title="Remove your verdict"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          </div>
        )}

        {/* Community Consensus Breakdown */}
        {summary && summary.totalVerdicts > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-mono text-cv-text-muted uppercase tracking-wider">
              Current Community Consensus ({summary.totalVerdicts} verdicts)
            </h4>
            <VerdictBreakdown breakdown={summary.breakdown} totalVerdicts={summary.totalVerdicts} />
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* Interactive Preset Pills */}
          <div>
            <label className="block text-xs font-mono text-cv-text-muted uppercase tracking-wider mb-2.5">
              Select Curated Verdict Preset
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {VERDICT_PRESETS.map((preset) => {
                const isSelected = selectedVerdict === preset.tag;
                return (
                  <motion.button
                    key={preset.tag}
                    type="button"
                    onClick={() => handlePresetSelect(preset.tag)}
                    onMouseEnter={() => setHoveredPreset(preset.tag)}
                    onMouseLeave={() => setHoveredPreset(null)}
                    whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className={`relative px-3 py-2.5 rounded-xl text-xs font-mono font-semibold border text-center transition-all cursor-pointer ${
                      isSelected
                        ? `${preset.bg} ${preset.border} ${preset.color} shadow-[0_0_16px_-4px_rgba(245,196,81,0.4)]`
                        : 'bg-cv-surface border-cv-border text-cv-text-secondary hover:text-cv-text hover:bg-cv-surface-hover hover:border-cv-border-strong'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={prefersReducedMotion ? undefined : 'verdict-modal-preset-ring'}
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl ring-2 ring-cv-accent pointer-events-none"
                      />
                    )}
                    <span className="relative z-10">{preset.tag}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Custom Verdict Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="custom-verdict-input"
                className="text-xs font-mono text-cv-text-muted uppercase tracking-wider"
              >
                Or Write Custom Verdict (2–30 chars)
              </label>
              <span className="text-[10px] font-mono text-cv-text-muted tabular-nums">
                {customInput.length}/30
              </span>
            </div>
            <input
              id="custom-verdict-input"
              type="text"
              maxLength={30}
              value={customInput}
              onChange={handleCustomChange}
              placeholder="e.g., Pure Theatrical Magic"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cv-surface border border-cv-border text-cv-text placeholder:text-cv-text-muted text-xs font-sans focus:outline-none focus:border-cv-accent transition-colors"
            />
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="flex items-center space-x-2 text-xs text-cv-danger-text font-mono">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={closeVerdictModal}
              className="px-4 py-2 rounded-full text-xs font-mono text-cv-text-muted hover:text-cv-text hover:bg-cv-surface transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              disabled={!selectedVerdict.trim()}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="px-5 py-2.5 rounded-full bg-cv-btn-primary hover:bg-cv-btn-primary-hover disabled:opacity-40 disabled:cursor-not-allowed text-cv-btn-primary-text font-sans text-xs font-bold tracking-wider uppercase transition-all shadow-[0_0_18px_-4px_rgba(245,196,81,0.45)] cursor-pointer"
            >
              {existingUserVerdict ? 'UPDATE VERDICT' : 'RECORD VERDICT'}
            </motion.button>
          </div>
        </form>

        {/* Notice of Local Status */}
        <div className="pt-2 border-t border-cv-border text-[10px] font-mono text-cv-text-muted">
          LOCAL VERDICT TAGS // One-phrase vibe meter stored locally alongside your Supabase member reviews.
        </div>
      </motion.div>
    </div>
  );
}
