import { Bookmark, CheckCircle2, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { PLATFORM_LIST, PLATFORMS } from '../data/platforms';
import { TRANSLATIONS } from '../i18n/translations';
import { searchTmdbTitles, type TmdbSearchResult } from '../services/tmdb';
import type {
  CatalogItem,
  Language,
  LibraryState,
  MediaType,
  PlatformId,
  WatchItem,
} from '../types';

interface LibraryViewProps {
  lang: Language;
  library: LibraryState;
  tmdbToken: string;
  onAddWatching: (item: WatchItem) => void;
  onUpdateProgress: (id: string, progressLabel: string) => void;
  onFinishWatching: (id: string) => void;
  onRemoveWatching: (id: string) => void;
  onMoveSavedToWatching: (item: CatalogItem) => void;
  onRemoveSaved: (id: string) => void;
  onRestoreWatched: (id: string) => void;
  onRestoreDismissed: (id: string) => void;
}

export function LibraryView({
  lang,
  library,
  tmdbToken,
  onAddWatching,
  onUpdateProgress,
  onFinishWatching,
  onRemoveWatching,
  onMoveSavedToWatching,
  onRemoveSaved,
  onRestoreWatched,
  onRestoreDismissed,
}: LibraryViewProps) {
  const t = TRANSLATIONS[lang];
  const l = t.library;

  const [title, setTitle] = useState('');
  const [mediaType, setMediaType] = useState<MediaType>('tv');
  const [platform, setPlatform] = useState<PlatformId>('netflix');
  const [progress, setProgress] = useState(l.defaultProgressTv);
  const [runtime, setRuntime] = useState('45');
  const [searchResults, setSearchResults] = useState<TmdbSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedTmdb, setSelectedTmdb] = useState<TmdbSearchResult | null>(null);

  async function handleTmdbLookup() {
    if (!tmdbToken.trim() || !title.trim()) return;
    setSearching(true);
    try {
      const found = await searchTmdbTitles(tmdbToken, title, fetch, lang);
      setSearchResults(found);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  function handleSelectResult(result: TmdbSearchResult) {
    setSelectedTmdb(result);
    setTitle(result.title);
    setMediaType(result.mediaType);
    setProgress(result.mediaType === 'tv' ? l.defaultProgressTv : l.defaultProgressMovie);
    setRuntime(result.mediaType === 'tv' ? '45' : '110');
    setSearchResults([]);
  }

  function handleAddSubmit(event: React.FormEvent) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const watchItem: WatchItem = {
      id: selectedTmdb
        ? `tmdb-${selectedTmdb.mediaType}-${selectedTmdb.tmdbId}`
        : `manual-${Date.now()}`,
      tmdbId: selectedTmdb?.tmdbId,
      mediaType,
      title: cleanTitle,
      year: selectedTmdb?.year ?? 0,
      platform,
      progressLabel:
        progress.trim() || (mediaType === 'tv' ? l.defaultProgressTv : l.defaultProgressMovie),
      runtimeMinutes: Math.max(15, Number(runtime) || 45),
      overview: selectedTmdb?.overview,
      posterUrl: selectedTmdb?.posterUrl,
      updatedAt: new Date().toISOString(),
    };

    onAddWatching(watchItem);
    setTitle('');
    setProgress(l.defaultProgressTv);
    setSelectedTmdb(null);
    setSearchResults([]);
  }

  function bumpEpisode(item: WatchItem) {
    const match = item.progressLabel.match(/^(.*?)(\d+)\s*$/);
    if (match) {
      const nextNum = Number(match[2]) + 1;
      onUpdateProgress(item.id, `${match[1]}${nextNum}`);
    } else {
      onUpdateProgress(item.id, `${item.progressLabel} +1`);
    }
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="heading-en-curso" className="space-y-4">
        <div>
          <h1 id="heading-en-curso" className="font-editorial text-2xl sm:text-3xl font-semibold">
            {l.heading}
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">{l.subtitle}</p>
        </div>

        <form
          onSubmit={handleAddSubmit}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4"
        >
          <h2 className="text-base font-semibold text-[var(--text)]">{l.addFormTitle}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5 space-y-1">
              <label htmlFor="watch-title" className="block text-xs font-medium text-[var(--muted)]">
                {l.titleLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="watch-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setSelectedTmdb(null);
                  }}
                  placeholder={l.titlePlaceholder}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                />
                {tmdbToken.trim() && (
                  <button
                    type="button"
                    onClick={handleTmdbLookup}
                    disabled={searching || !title.trim()}
                    aria-label={l.searchTmdbAria}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] px-3 py-2 text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    TMDB
                  </button>
                )}
              </div>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label htmlFor="watch-type" className="block text-xs font-medium text-[var(--muted)]">
                {l.formatLabel}
              </label>
              <select
                id="watch-type"
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as MediaType)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-sm text-[var(--text)]"
              >
                <option value="tv">{t.card.series}</option>
                <option value="movie">{t.card.movie}</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor="watch-platform"
                className="block text-xs font-medium text-[var(--muted)]"
              >
                {l.platformLabel}
              </label>
              <select
                id="watch-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as PlatformId)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-sm text-[var(--text)]"
              >
                {PLATFORM_LIST.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3 space-y-1">
              <label
                htmlFor="watch-progress"
                className="block text-xs font-medium text-[var(--muted)]"
              >
                {l.progressLabel}
              </label>
              <input
                id="watch-progress"
                type="text"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
              />
            </div>
          </div>

          {searchResults.length > 0 && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 space-y-1">
              <p className="text-xs text-[var(--muted)] px-2 py-1">{l.tmdbResultsHint}</p>
              {searchResults.map((res) => (
                <button
                  key={`${res.mediaType}-${res.tmdbId}`}
                  type="button"
                  onClick={() => handleSelectResult(res)}
                  className="w-full text-left rounded-md px-2.5 py-1.5 text-sm hover:bg-[var(--surface-2)] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="font-medium text-[var(--text)]">{res.title}</span>
                  <span className="text-xs text-[var(--muted)]">
                    {res.mediaType === 'tv' ? t.card.series : t.card.movie}
                    {res.year ? ` · ${res.year}` : ''}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
              <label htmlFor="watch-runtime">{l.runtimeLabel}</label>
              <input
                id="watch-runtime"
                type="number"
                min={15}
                max={240}
                value={runtime}
                onChange={(e) => setRuntime(e.target.value)}
                className="w-20 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-sm text-[var(--text)]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-4 py-2 text-sm font-semibold cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {l.addButton}
            </button>
          </div>
        </form>

        {library.watching.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-6 text-sm text-[var(--muted)]">
            {l.emptyWatching}
          </div>
        ) : (
          <ul className="space-y-3 list-none p-0 m-0">
            {library.watching.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="font-editorial text-lg font-semibold text-[var(--text)] truncate">
                    {item.title}
                    {item.year > 0 && (
                      <span className="font-sans text-sm font-normal text-[var(--muted)] ml-1.5">
                        ({item.year})
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {PLATFORMS[item.platform]?.shortName ?? item.platform} · {item.progressLabel} · ~
                    {item.runtimeMinutes} min
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {item.mediaType === 'tv' && (
                    <button
                      type="button"
                      onClick={() => bumpEpisode(item)}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] px-3 py-1.5 text-xs font-medium cursor-pointer"
                    >
                      {l.bumpEpisode}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onFinishWatching(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--teal)] px-3 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--teal)]" aria-hidden="true" />
                    {l.finished}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveWatching(item.id)}
                    aria-label={l.removeWatchingAria(item.title)}
                    className="inline-flex items-center gap-1 rounded-lg border border-transparent hover:bg-[var(--danger-bg)] text-[var(--muted)] hover:text-[var(--danger)] px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {l.remove}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section aria-labelledby="heading-guardadas" className="space-y-3">
          <h2
            id="heading-guardadas"
            className="font-editorial text-xl font-semibold flex items-center gap-2"
          >
            <Bookmark className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            {l.savedHeading(library.savedForLater.length)}
          </h2>

          {library.savedForLater.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{l.emptySaved}</p>
          ) : (
            <ul className="space-y-2 list-none p-0 m-0">
              {library.savedForLater.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{item.title}</p>
                    <p className="text-xs text-[var(--muted)]">
                      {item.platforms.map((p) => PLATFORMS[p]?.shortName).join(', ')} ·{' '}
                      {item.runtimeLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onMoveSavedToWatching(item)}
                      className="rounded-md bg-[var(--accent)] text-[var(--accent-fg)] px-2.5 py-1 text-xs font-semibold cursor-pointer"
                    >
                      {t.card.watchNow}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(item.id)}
                      aria-label={l.removeSavedAria(item.title)}
                      className="rounded-md border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                    >
                      {l.remove}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="heading-ya-vistas" className="space-y-3">
          <h2
            id="heading-ya-vistas"
            className="font-editorial text-xl font-semibold flex items-center gap-2"
          >
            <CheckCircle2 className="h-4 w-4 text-[var(--teal)]" aria-hidden="true" />
            {l.watchedHeading(library.watched.length)}
          </h2>

          {library.watched.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{l.emptyWatched}</p>
          ) : (
            <ul className="space-y-2 list-none p-0 m-0">
              {library.watched.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {entry.title}
                      {entry.year > 0 ? ` (${entry.year})` : ''}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {entry.mediaType === 'tv' ? t.card.series : t.card.movie}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreWatched(entry.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] px-2.5 py-1 text-xs font-medium cursor-pointer shrink-0"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    {l.restore}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="heading-descartadas" className="space-y-3">
          <h2 id="heading-descartadas" className="font-editorial text-xl font-semibold">
            {l.dismissedHeading(library.dismissed.length)}
          </h2>

          {library.dismissed.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{l.emptyDismissed}</p>
          ) : (
            <ul className="space-y-2 list-none p-0 m-0">
              {library.dismissed.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {entry.title}
                      {entry.year > 0 ? ` (${entry.year})` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreDismissed(entry.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] px-2.5 py-1 text-xs font-medium cursor-pointer shrink-0"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    {l.restore}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
