import { useEffect, useRef, useState, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  X,
  Film,
  Tv,
  Star,
  Loader2,
  AlertCircle,
  RotateCcw,
  CornerDownLeft,
} from 'lucide-react';
import { useUIStore } from '@/stores/ui-store';
import { useMultiSearch, MIN_SEARCH_QUERY_LENGTH } from '@/hooks/useSearch';
import { getPlatformShortcut } from '@/lib/platform';
import { getPlaceholderImageUri } from '@/services/tmdb/images';
import { NormalizedMediaItem } from '@/types/media';

export default function CommandPalette() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { isCommandPaletteOpen, setCommandPaletteOpen, toggleCommandPalette } = useUIStore();
  const shortcut = getPlatformShortcut();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [brokenPosters, setBrokenPosters] = useState<Record<string, boolean>>({});

  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isNavigatingRef = useRef<boolean>(false);

  const {
    results,
    debouncedQuery,
    isQueryActive,
    isDebouncing,
    isLoading,
    isError,
    error,
    refetch,
  } = useMultiSearch(query);

  const isSearching = isDebouncing || isLoading;

  // Register global Ctrl+K (Windows/Linux) & Cmd+K (macOS) plus Escape close shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isPaletteInput = Boolean(inputRef.current && target === inputRef.current);
      const isOtherEditable = Boolean(
        target &&
          !isPaletteInput &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
      );

      if (isOtherEditable) return;

      const isShortcutKey =
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === 'k';

      if (isShortcutKey) {
        e.preventDefault();
        toggleCommandPalette();
        return;
      }

      if (e.key === 'Escape' && isCommandPaletteOpen) {
        e.preventDefault();
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen, toggleCommandPalette]);

  // Manage focus entry/restoration and reset transient query state when palette closes
  useEffect(() => {
    if (isCommandPaletteOpen) {
      isNavigatingRef.current = false;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      inputRef.current?.focus();
    } else {
      setQuery('');
      setSelectedIndex(0);
      setBrokenPosters({});
      if (!isNavigatingRef.current && previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    }
  }, [isCommandPaletteOpen]);

  useEffect(() => {
    if (results.length > 0) {
      setSelectedIndex(0);
    } else {
      setSelectedIndex(-1);
    }
  }, [results]);

  useEffect(() => {
    if (selectedIndex >= 0 && optionRefs.current[selectedIndex]) {
      optionRefs.current[selectedIndex]?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const handleClose = () => {
    setCommandPaletteOpen(false);
  };

  const handleSelectItem = (item: NormalizedMediaItem) => {
    isNavigatingRef.current = true;
    setCommandPaletteOpen(false);
    navigate(`/${item.mediaType}/${item.rawId}`);
  };

  const handleInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
      return;
    }

    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && !isSearching) {
      e.preventDefault();
      const targetIdx =
        selectedIndex >= 0 && selectedIndex < results.length ? selectedIndex : 0;
      handleSelectItem(results[targetIdx]);
    }
  };

  if (!isCommandPaletteOpen) return null;

  const activeDescendantId =
    results.length > 0 && selectedIndex >= 0 && selectedIndex < results.length
      ? `search-option-${results[selectedIndex].id}`
      : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="command-palette-title"
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 bg-cv-overlay/75 backdrop-blur-sm overflow-y-auto"
      onClick={handleClose}
    >
      <motion.div
        style={{ transformOrigin: 'top center' }}
        initial={
          prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: -14 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.7 }}
        className="w-full max-w-2xl bg-cv-card-elevated border border-cv-border-strong rounded-2xl shadow-cv-elevated overflow-hidden text-cv-text"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Palette Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-cv-border bg-cv-card">
          <div className="flex items-center space-x-2.5">
            <Search className="h-4 w-4 text-cv-accent" />
            <h2
              id="command-palette-title"
              className="font-editorial text-base sm:text-lg font-medium text-cv-text"
            >
              Omni-Search Cinema
            </h2>
          </div>

          <div className="flex items-center space-x-2">
            <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono bg-cv-surface border border-cv-border rounded text-cv-accent font-semibold">
              {shortcut}
            </kbd>
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 text-cv-text-muted hover:text-cv-text hover:bg-cv-surface rounded-lg transition-colors cursor-pointer"
              aria-label="Close search"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search Input Field */}
        <div className="p-3 sm:p-4 border-b border-cv-border bg-cv-surface/65">
          <div className="relative flex items-center">
            <Search className="h-4 w-4 text-cv-accent absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search movies & TV series by title..."
              aria-label="Search movies and TV shows"
              aria-expanded={results.length > 0}
              aria-controls="command-palette-listbox"
              aria-activedescendant={activeDescendantId}
              aria-autocomplete="list"
              autoComplete="off"
              spellCheck={false}
              className="w-full pl-10 pr-10 py-2.5 text-sm font-sans bg-cv-card border border-cv-border focus:border-cv-accent rounded-xl text-cv-text placeholder:text-cv-text-muted focus:outline-none transition-colors"
            />

            {isSearching ? (
              <Loader2
                className="h-4 w-4 text-cv-accent animate-spin absolute right-3.5"
                aria-hidden="true"
              />
            ) : query.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="absolute right-2.5 p-1 text-cv-text-muted hover:text-cv-text hover:bg-cv-surface rounded transition-colors cursor-pointer"
                aria-label="Clear search query"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Dynamic Search Body: Idle / Loading / Error / Empty / Live Results */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-cv-border">
          {!isQueryActive ? (
            <div className="px-5 py-8 text-center space-y-2">
              <p className="font-sans text-sm font-semibold text-cv-text">
                Search TMDB Movies &amp; Television
              </p>
              <p className="text-xs font-mono text-cv-text-muted">
                Enter at least {MIN_SEARCH_QUERY_LENGTH} characters to query live titles across film &amp; series.
              </p>
            </div>
          ) : isSearching && results.length === 0 ? (
            <div
              className="px-5 py-8 flex items-center justify-center space-x-2.5 text-xs font-mono text-cv-text-muted"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="h-4 w-4 text-cv-accent animate-spin" />
              <span>SEARCHING TMDB CATALOG...</span>
            </div>
          ) : isError ? (
            <div className="p-5 sm:p-6 text-center space-y-3" role="alert">
              <div className="inline-flex items-center justify-center p-2 rounded-full bg-cv-danger/15 text-cv-danger-text border border-cv-danger/35">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-sans text-sm font-bold text-cv-text">
                  Search Request Failed
                </h3>
                <p className="text-xs font-sans text-cv-text-secondary max-w-md mx-auto">
                  {error?.message || 'Unable to query TMDB search services right now.'}
                </p>
              </div>
              <button
                type="button"
                onClick={refetch}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cv-surface hover:bg-cv-surface-hover border border-cv-border text-xs font-mono font-bold text-cv-text transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-cv-accent" />
                <span>RETRY SEARCH</span>
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="px-5 py-8 text-center space-y-1.5" role="status" aria-live="polite">
              <p className="font-sans text-sm font-bold text-cv-text">
                No Matching Titles Found
              </p>
              <p className="text-xs font-mono text-cv-text-muted">
                No movies or TV shows matched &ldquo;{debouncedQuery}&rdquo;.
              </p>
            </div>
          ) : (
            <div
              id="command-palette-listbox"
              role="listbox"
              aria-label="Search results"
              className="p-2 space-y-1"
            >
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const isMovie = item.mediaType === 'movie';
                const posterSrc =
                  brokenPosters[item.id] || !item.posterUrl
                    ? getPlaceholderImageUri(item.title, 'poster')
                    : item.posterUrl;

                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    id={`search-option-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleSelectItem(item)}
                    className={`w-full flex items-center gap-3.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-cv-surface border-cv-accent/70'
                        : 'bg-transparent border-transparent hover:bg-cv-surface/65'
                    }`}
                  >
                    {/* Strict 2:3 Poster Thumbnail */}
                    <div className="w-11 aspect-[2/3] rounded-md overflow-hidden bg-cv-surface border border-cv-border shrink-0">
                      <img
                        src={posterSrc}
                        alt={`${item.title} poster`}
                        onError={() =>
                          setBrokenPosters((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    {/* Title, Media Type Badge & Release Year */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-sans text-sm font-bold text-cv-text truncate">
                          {item.title}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span
                          className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider ${
                            isMovie
                              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-600 dark:text-emerald-300'
                              : 'bg-sky-500/15 border-sky-500/35 text-sky-600 dark:text-sky-300'
                          }`}
                        >
                          {isMovie ? (
                            <Film className="h-2.5 w-2.5" />
                          ) : (
                            <Tv className="h-2.5 w-2.5" />
                          )}
                          <span>{isMovie ? 'Movie' : 'TV Show'}</span>
                        </span>

                        <span className="text-cv-text-muted font-medium">{item.year}</span>

                        {item.genreNames.length > 0 && (
                          <span className="text-cv-text-muted truncate">
                            • {item.genreNames[0]}
                          </span>
                        )}

                        {item.tmdbRating > 0 && (
                          <span className="inline-flex items-center space-x-1 text-cv-text font-bold">
                            <Star className="h-3 w-3 text-cv-accent fill-cv-accent" />
                            <span>{item.tmdbRating}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Selection Affordance */}
                    <div className="hidden sm:flex items-center shrink-0">
                      {isSelected && (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-cv-card border border-cv-border text-[10px] font-mono font-bold text-cv-accent">
                          <CornerDownLeft className="h-3 w-3" />
                          <span>OPEN</span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="px-4 py-2.5 bg-cv-surface/70 border-t border-cv-border flex items-center justify-between text-[10px] font-mono text-cv-text-muted">
          <span>
            {isQueryActive && !isSearching && !isError
              ? `${results.length} ${results.length === 1 ? 'RESULT' : 'RESULTS'} // TMDB MULTI-SEARCH`
              : 'TMDB MULTI-SEARCH // MOVIES & TV SHOWS'}
          </span>
          <div className="hidden sm:flex items-center space-x-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
