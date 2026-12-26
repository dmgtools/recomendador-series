import { AlertCircle, CheckCircle2, Info, Loader2, RefreshCw, Search } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, LastSearchState } from '../types';

interface SearchStatusBarProps {
  lang: Language;
  loading: boolean;
  lastSearch: LastSearchState;
  hasTmdbToken: boolean;
  onLaunchSearch: () => void;
}

export function SearchStatusBar({
  lang,
  loading,
  lastSearch,
  hasTmdbToken,
  onLaunchSearch,
}: SearchStatusBarProps) {
  const t = TRANSLATIONS[lang];
  const bar = t.searchBar;

  const mediaLabel = t.mediaFilterLabels[lastSearch.mediaFilter];
  const resolvedSource = lastSearch.source ?? (hasTmdbToken ? 'tmdb' : 'demo');
  const sourceLabel = t.sources[resolvedSource];

  let statusText = bar.statusIdle;
  if (loading || lastSearch.status === 'searching') {
    statusText = bar.statusSearching(sourceLabel, mediaLabel, lastSearch.resultCount);
  } else if (lastSearch.status === 'success') {
    statusText = bar.statusSuccess(
      lastSearch.foundCount ?? 0,
      lastSearch.candidateCount ?? 0,
      sourceLabel,
      mediaLabel,
      lastSearch.finishedAt ?? lastSearch.startedAt,
    );
  } else if (lastSearch.status === 'empty') {
    statusText = bar.statusEmpty(
      sourceLabel,
      mediaLabel,
      lastSearch.finishedAt ?? lastSearch.startedAt,
    );
  } else if (lastSearch.status === 'error') {
    statusText = bar.statusError(lastSearch.finishedAt ?? lastSearch.startedAt);
  }

  const isSearching = loading || lastSearch.status === 'searching';
  const isError = !isSearching && lastSearch.status === 'error';
  const isSuccess = !isSearching && lastSearch.status === 'success';

  const containerTone = isSearching
    ? 'border-[var(--accent)]/60 bg-[var(--accent)]/10'
    : isError
      ? 'border-[var(--danger)]/50 bg-[var(--danger-bg)]'
      : 'border-[var(--border)] bg-[var(--surface)]/95';

  const buttonLabel = isSearching
    ? bar.ctaSearching
    : lastSearch.status === 'idle'
      ? bar.ctaIdle
      : bar.ctaRelaunch;

  return (
    <div
      role="region"
      aria-label={bar.regionLabel}
      className={`border-b ${containerTone} backdrop-blur`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
        <div
          role="status"
          aria-live="polite"
          className="flex items-start sm:items-center gap-2 min-w-[13rem] flex-1 text-xs sm:text-sm"
        >
          {isSearching ? (
            <Loader2
              className="h-4 w-4 text-[var(--accent)] animate-spin shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
          ) : isError ? (
            <AlertCircle
              className="h-4 w-4 text-[var(--danger)] shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
          ) : isSuccess ? (
            <CheckCircle2
              className="h-4 w-4 text-[var(--teal)] shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
          ) : (
            <Info
              className="h-4 w-4 text-[var(--muted)] shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
          )}

          <span
            className={`leading-snug sm:truncate ${
              isSearching || isError ? 'font-semibold text-[var(--text)]' : 'text-[var(--text)]'
            }`}
            title={statusText}
          >
            {statusText}
          </span>
        </div>

        <button
          type="button"
          onClick={onLaunchSearch}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
        >
          {isSearching ? (
            <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{buttonLabel}</span>
        </button>
      </div>
    </div>
  );
}
