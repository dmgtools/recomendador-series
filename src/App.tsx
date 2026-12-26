import {
  AlertCircle,
  Clapperboard,
  Film,
  ListVideo,
  Loader2,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
  Undo2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LibraryView } from './components/LibraryView';
import { ProfileView } from './components/ProfileView';
import { RecommendationCard } from './components/RecommendationCard';
import { SearchStatusBar } from './components/SearchStatusBar';
import { SelectorPanel } from './components/SelectorPanel';
import { SettingsView } from './components/SettingsView';
import { PLATFORMS, buildPlatformWatchUrl } from './data/platforms';
import { TRANSLATIONS } from './i18n/translations';
import { getRecommendations } from './services/recommender';
import {
  clearApiKeys,
  loadAutoReload,
  loadLanguage,
  loadLibrary,
  loadProfile,
  loadSettings,
  loadTheme,
  saveAutoReload,
  saveLanguage,
  saveLibrary,
  saveProfile,
  saveSettings,
  saveTheme,
} from './services/storage';
import type {
  ApiSettings,
  CatalogItem,
  Language,
  LastSearchState,
  LibraryState,
  RecommendationResult,
  SelectionPreferences,
  TasteProfile,
  ThemePreference,
  WatchItem,
} from './types';

type ActiveTab = 'today' | 'library' | 'profile' | 'settings';

interface ToastState {
  message: string;
  undoDismissId?: string;
  undoWatchedId?: string;
  undoHate?: {
    id: string;
    title: string;
    prevRating?: number;
  };
}

function normalizeTitleMatch(raw: string): string {
  return raw
    .replace(/\(\d{4}\)/g, '')
    .toLowerCase()
    .replace(/[^a-záéíóúñü0-9]+/g, ' ')
    .trim();
}

function formatProfileTitle(title: string, year: number): string {
  return year > 0 ? `${title} (${year})` : title;
}

function addUniqueTitleEntry(list: string[], title: string, year: number): string[] {
  const key = normalizeTitleMatch(title);
  if (list.some((existing) => normalizeTitleMatch(existing) === key)) {
    return list;
  }
  return [...list, formatProfileTitle(title, year)];
}

function removeTitleEntry(list: string[], title: string): string[] {
  const key = normalizeTitleMatch(title);
  return list.filter((existing) => normalizeTitleMatch(existing) !== key);
}

const INITIAL_PREFS: SelectionPreferences = {
  mediaFilter: 'all',
  resultCount: 6,
  timeBudget: 'medium',
  energy: 'hooked',
  mode: 'new',
  moodNote: '',
};

function formatTimeStamp(lang: Language): string {
  return new Date().toLocaleTimeString(lang === 'en' ? 'en-GB' : 'es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [theme, setTheme] = useState<ThemePreference>(() => loadTheme());
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [autoReload, setAutoReload] = useState<boolean>(() => loadAutoReload());
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [profile, setProfile] = useState<TasteProfile>(() => loadProfile());
  const [settings, setSettings] = useState<ApiSettings>(() => loadSettings());
  const [library, setLibrary] = useState<LibraryState>(() => loadLibrary());
  const [prefs, setPrefs] = useState<SelectionPreferences>(INITIAL_PREFS);

  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [lastSearch, setLastSearch] = useState<LastSearchState>({
    status: 'idle',
    startedAt: '',
    mediaFilter: INITIAL_PREFS.mediaFilter,
    resultCount: INITIAL_PREFS.resultCount,
  });

  const requestSeqRef = useRef(0);
  const moodDebounceRef = useRef<number | null>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].documentTitle;
    saveLanguage(lang);
  }, [lang]);

  const runSelection = useCallback(
    async (
      currentProfile: TasteProfile,
      currentSettings: ApiSettings,
      currentLibrary: LibraryState,
      currentPrefs: SelectionPreferences,
      currentLang: Language,
    ) => {
      const requestId = ++requestSeqRef.current;
      const startedAt = formatTimeStamp(currentLang);
      const expectedSource: LastSearchState['source'] =
        currentPrefs.mode === 'resume' && currentLibrary.watching.length > 0
          ? 'watchlist'
          : currentSettings.tmdbToken.trim()
            ? 'tmdb'
            : 'demo';

      setLoading(true);
      setErrorMsg(null);
      setLastSearch({
        status: 'searching',
        startedAt,
        mediaFilter: currentPrefs.mediaFilter,
        resultCount: currentPrefs.resultCount,
        source: expectedSource,
      });

      try {
        const res = await getRecommendations(
          currentProfile,
          currentSettings,
          currentLibrary,
          currentPrefs,
          fetch,
          currentLang,
        );
        if (requestId !== requestSeqRef.current) return;

        const finishedAt = formatTimeStamp(currentLang);
        setResult(res);
        setLastSearch({
          status: res.recommendations.length > 0 ? 'success' : 'empty',
          startedAt,
          finishedAt,
          mediaFilter: currentPrefs.mediaFilter,
          resultCount: currentPrefs.resultCount,
          foundCount: res.recommendations.length,
          candidateCount: res.candidateCount,
          source: res.source,
        });
      } catch (err) {
        if (requestId !== requestSeqRef.current) return;

        const message =
          err instanceof Error ? err.message : TRANSLATIONS[currentLang].today.errorFallback;
        const finishedAt = formatTimeStamp(currentLang);
        setErrorMsg(message);
        setLastSearch({
          status: 'error',
          startedAt,
          finishedAt,
          mediaFilter: currentPrefs.mediaFilter,
          resultCount: currentPrefs.resultCount,
          source: expectedSource,
          errorMessage: message,
        });
      } finally {
        if (requestId === requestSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    void runSelection(profile, settings, library, prefs, lang);
    // Solo la carga inicial para tener una selección lista al abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (moodDebounceRef.current !== null) {
        window.clearTimeout(moodDebounceRef.current);
      }
    };
  }, []);

  function handlePrefsChange(next: SelectionPreferences) {
    const onlyMoodChanged =
      next.moodNote !== prefs.moodNote &&
      next.mediaFilter === prefs.mediaFilter &&
      next.resultCount === prefs.resultCount &&
      next.timeBudget === prefs.timeBudget &&
      next.energy === prefs.energy &&
      next.mode === prefs.mode;

    setPrefs(next);

    if (!autoReload) return;

    if (moodDebounceRef.current !== null) {
      window.clearTimeout(moodDebounceRef.current);
      moodDebounceRef.current = null;
    }

    if (onlyMoodChanged) {
      moodDebounceRef.current = window.setTimeout(() => {
        moodDebounceRef.current = null;
        void runSelection(profile, settings, library, next, lang);
      }, 450);
    } else {
      void runSelection(profile, settings, library, next, lang);
    }
  }

  function handleToggleAutoReload(enabled: boolean) {
    setAutoReload(enabled);
    saveAutoReload(enabled);
  }

  function handleLanguageChange(nextLang: Language) {
    if (nextLang === lang) return;
    setLang(nextLang);
    void runSelection(profile, settings, library, prefs, nextLang);
  }

  function handleLaunchSearchFromBar() {
    if (moodDebounceRef.current !== null) {
      window.clearTimeout(moodDebounceRef.current);
      moodDebounceRef.current = null;
    }
    if (activeTab !== 'today') {
      setActiveTab('today');
    }
    setToast(null);
    void runSelection(profile, settings, library, prefs, lang);
  }

  function updateLibrary(updater: (prev: LibraryState) => LibraryState) {
    setLibrary((prev) => {
      const next = updater(prev);
      saveLibrary(next);
      return next;
    });
  }

  function handleWatchNow(item: CatalogItem) {
    const primaryPlatform = item.platforms[0] ?? 'netflix';
    const platformName = PLATFORMS[primaryPlatform]?.shortName ?? primaryPlatform;
    const watchUrl = buildPlatformWatchUrl(primaryPlatform, item.title);
    window.open(watchUrl, '_blank', 'noopener,noreferrer');

    const newWatch: WatchItem = {
      id: item.id,
      tmdbId: item.tmdbId,
      mediaType: item.mediaType,
      title: item.title,
      year: item.year,
      platform: primaryPlatform,
      progressLabel:
        item.progressLabel ??
        (item.mediaType === 'tv' ? t.library.defaultProgressTv : t.library.startedMovie),
      runtimeMinutes: item.runtimeMinutes,
      overview: item.overview,
      posterUrl: item.posterUrl,
      updatedAt: new Date().toISOString(),
    };

    updateLibrary((prev) => ({
      ...prev,
      watching: [newWatch, ...prev.watching.filter((w) => w.id !== item.id)],
      savedForLater: prev.savedForLater.filter((s) => s.id !== item.id),
    }));

    setToast({ message: t.toast.openedAndWatching(item.title, platformName) });
  }

  function applyRating(
    target: {
      id: string;
      title: string;
      year: number;
      mediaType: 'movie' | 'tv';
      genreIds?: number[];
    },
    rawValue: number,
    isFavoriteAction = false,
  ) {
    const value = Math.max(0, Math.min(5, Math.round(rawValue * 2) / 2));
    const existingMeta = library.ratingMeta[target.id];
    const nextLibrary: LibraryState = {
      ...library,
      ratings: {
        ...library.ratings,
        [target.id]: value,
      },
      ratingMeta: {
        ...library.ratingMeta,
        [target.id]: {
          title: target.title,
          year: target.year,
          mediaType: target.mediaType,
          genreIds:
            target.genreIds && target.genreIds.length > 0
              ? target.genreIds
              : (existingMeta?.genreIds ?? []),
        },
      },
    };
    setLibrary(nextLibrary);
    saveLibrary(nextLibrary);

    if (value >= 4) {
      const nextProfile: TasteProfile = {
        ...profile,
        peliculasReferencia:
          target.mediaType === 'movie'
            ? addUniqueTitleEntry(profile.peliculasReferencia, target.title, target.year)
            : profile.peliculasReferencia,
        seriesReferencia:
          target.mediaType === 'tv'
            ? addUniqueTitleEntry(profile.seriesReferencia, target.title, target.year)
            : profile.seriesReferencia,
        lineasRojas: removeTitleEntry(profile.lineasRojas, target.title),
      };
      setProfile(nextProfile);
      saveProfile(nextProfile);
      setToast({
        message: isFavoriteAction
          ? t.toast.markedFavorite(target.title, target.mediaType)
          : t.toast.ratedAndAddedRef(target.title, value, target.mediaType),
      });
    } else {
      setToast({ message: t.toast.rated(target.title, value) });
    }
  }

  function handleHateIt(item: CatalogItem) {
    const prevRating = library.ratings[item.id];
    const nextLibrary: LibraryState = {
      ...library,
      watching: library.watching.filter((w) => w.id !== item.id),
      savedForLater: library.savedForLater.filter((s) => s.id !== item.id),
      dismissed: [
        {
          id: item.id,
          title: item.title,
          year: item.year,
          dismissedAt: new Date().toISOString(),
        },
        ...library.dismissed.filter((d) => d.id !== item.id),
      ],
      ratings: {
        ...library.ratings,
        [item.id]: 0,
      },
      ratingMeta: {
        ...library.ratingMeta,
        [item.id]: {
          title: item.title,
          year: item.year,
          mediaType: item.mediaType,
          genreIds: item.genreIds,
        },
      },
    };

    const nextProfile: TasteProfile = {
      ...profile,
      peliculasReferencia: removeTitleEntry(profile.peliculasReferencia, item.title),
      seriesReferencia: removeTitleEntry(profile.seriesReferencia, item.title),
      lineasRojas: addUniqueTitleEntry(profile.lineasRojas, item.title, item.year),
    };

    setLibrary(nextLibrary);
    saveLibrary(nextLibrary);
    setProfile(nextProfile);
    saveProfile(nextProfile);
    setToast({
      message: t.toast.hated(item.title),
      undoHate: { id: item.id, title: item.title, prevRating },
    });
    void runSelection(nextProfile, settings, nextLibrary, prefs, lang);
  }

  function handleUndoHate(undoInfo: NonNullable<ToastState['undoHate']>) {
    const nextRatings = { ...library.ratings };
    if (undoInfo.prevRating === undefined) {
      delete nextRatings[undoInfo.id];
    } else {
      nextRatings[undoInfo.id] = undoInfo.prevRating;
    }

    const nextLibrary: LibraryState = {
      ...library,
      dismissed: library.dismissed.filter((d) => d.id !== undoInfo.id),
      ratings: nextRatings,
    };
    const nextProfile: TasteProfile = {
      ...profile,
      lineasRojas: removeTitleEntry(profile.lineasRojas, undoInfo.title),
    };

    setLibrary(nextLibrary);
    saveLibrary(nextLibrary);
    setProfile(nextProfile);
    saveProfile(nextProfile);
    setToast({ message: t.toast.undidHate(undoInfo.title) });
    if (activeTab === 'today') {
      void runSelection(nextProfile, settings, nextLibrary, prefs, lang);
    }
  }

  function handleMarkWatched(item: CatalogItem) {
    const nextLibrary: LibraryState = {
      ...library,
      watching: library.watching.filter((w) => w.id !== item.id),
      savedForLater: library.savedForLater.filter((s) => s.id !== item.id),
      watchedIds: library.watchedIds.includes(item.id)
        ? library.watchedIds
        : [...library.watchedIds, item.id],
      watched: [
        {
          id: item.id,
          title: item.title,
          year: item.year,
          mediaType: item.mediaType,
          watchedAt: new Date().toISOString(),
        },
        ...library.watched.filter((w) => w.id !== item.id),
      ],
    };
    setLibrary(nextLibrary);
    saveLibrary(nextLibrary);
    setToast({
      message: t.toast.markedWatched(item.title),
      undoWatchedId: item.id,
    });
    void runSelection(profile, settings, nextLibrary, prefs, lang);
  }

  function handleRestoreWatched(id: string) {
    const restored = library.watched.find((w) => w.id === id);
    const nextLibrary: LibraryState = {
      ...library,
      watchedIds: library.watchedIds.filter((wid) => wid !== id),
      watched: library.watched.filter((w) => w.id !== id),
    };
    setLibrary(nextLibrary);
    saveLibrary(nextLibrary);
    setToast(restored ? { message: t.toast.restoredWatched(restored.title) } : null);
    if (activeTab === 'today') {
      void runSelection(profile, settings, nextLibrary, prefs, lang);
    }
  }

  function handleDismiss(item: CatalogItem) {
    const nextLibrary: LibraryState = {
      ...library,
      dismissed: [
        {
          id: item.id,
          title: item.title,
          year: item.year,
          dismissedAt: new Date().toISOString(),
        },
        ...library.dismissed.filter((d) => d.id !== item.id),
      ],
      savedForLater: library.savedForLater.filter((s) => s.id !== item.id),
    };
    setLibrary(nextLibrary);
    saveLibrary(nextLibrary);
    setToast({
      message: t.toast.dismissed(item.title),
      undoDismissId: item.id,
    });
    void runSelection(profile, settings, nextLibrary, prefs, lang);
  }

  function handleRestoreDismissed(id: string) {
    const restored = library.dismissed.find((d) => d.id === id);
    const nextLibrary: LibraryState = {
      ...library,
      dismissed: library.dismissed.filter((d) => d.id !== id),
    };
    setLibrary(nextLibrary);
    saveLibrary(nextLibrary);
    setToast(restored ? { message: t.toast.restored(restored.title) } : null);
    if (activeTab === 'today') {
      void runSelection(profile, settings, nextLibrary, prefs, lang);
    }
  }

  function handleSaveProfile(next: TasteProfile) {
    setProfile(next);
    saveProfile(next);
  }

  function handleSaveSettings(next: ApiSettings) {
    setSettings(next);
    saveSettings(next);
  }

  function handleClearKeys() {
    clearApiKeys();
    setSettings({ tmdbToken: '' });
  }

  const primaryPick = result?.recommendations[0];
  const secondaryPicks = result?.recommendations.slice(1) ?? [];

  const sourceBadge = settings.tmdbToken.trim() ? t.brandSubtitleTmdb : t.brandSubtitleDemo;
  const activeSourceLabel = t.sources[lastSearch.source ?? (settings.tmdbToken.trim() ? 'tmdb' : 'demo')];
  const activeMediaLabel = t.mediaFilterLabels[prefs.mediaFilter];

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof Film; badge?: number }> = [
    { id: 'today', label: t.nav.today, icon: Film },
    { id: 'library', label: t.nav.library, icon: ListVideo, badge: library.watching.length },
    { id: 'profile', label: t.nav.profile, icon: SlidersHorizontal },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const languageSwitch = (
    <div
      role="group"
      aria-label={t.languageSwitchLabel}
      className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 shrink-0"
    >
      {(['es', 'en'] as const).map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => handleLanguageChange(code)}
            className={`rounded-md px-2 py-1 text-xs font-semibold uppercase cursor-pointer ${
              active
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );

  const themeButton = (
    <button
      type="button"
      onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      aria-label={theme === 'dark' ? t.themeToggleToLight : t.themeToggleToDark}
      title={theme === 'dark' ? t.themeToggleToLight : t.themeToggleToDark}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] cursor-pointer shrink-0"
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>

      <div className="sticky top-0 z-30">
        <header className="border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--accent)]"
                >
                  <Clapperboard className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-editorial text-lg font-semibold leading-none text-[var(--text)]">
                    Cartelera
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{sourceBadge}</p>
                </div>
              </div>

              <div className="sm:hidden flex items-center gap-1.5">
                {languageSwitch}
                {themeButton}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-1.5">
              <nav
                aria-label={t.navAriaLabel}
                className="flex flex-wrap items-center gap-1 sm:gap-1.5"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const current = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={current ? 'page' : undefined}
                      onClick={() => {
                        setActiveTab(item.id);
                        setToast(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap ${
                        current
                          ? 'bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border)]'
                          : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] border border-transparent'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="rounded-full bg-[var(--accent)] text-[var(--accent-fg)] px-1.5 py-0.2 text-[11px] font-semibold">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="hidden sm:flex items-center gap-1.5 ml-1">
                {languageSwitch}
                {themeButton}
              </div>
            </div>
          </div>
        </header>

        <SearchStatusBar
          lang={lang}
          loading={loading}
          lastSearch={lastSearch}
          hasTmdbToken={Boolean(settings.tmdbToken.trim())}
          onLaunchSearch={handleLaunchSearchFromBar}
        />
      </div>

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
          >
            <span>{toast.message}</span>
            <div className="flex items-center gap-2">
              {toast.undoDismissId && (
                <button
                  type="button"
                  onClick={() => handleRestoreDismissed(toast.undoDismissId!)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] cursor-pointer"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.toast.undo}
                </button>
              )}
              {toast.undoWatchedId && (
                <button
                  type="button"
                  onClick={() => handleRestoreWatched(toast.undoWatchedId!)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] cursor-pointer"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.toast.undo}
                </button>
              )}
              {toast.undoHate && (
                <button
                  type="button"
                  onClick={() => handleUndoHate(toast.undoHate!)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] cursor-pointer"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.toast.undo}
                </button>
              )}
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs text-[var(--muted)] hover:text-[var(--text)] cursor-pointer px-1"
              >
                {t.toast.close}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'today' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 lg:sticky lg:top-32">
              <SelectorPanel
                lang={lang}
                prefs={prefs}
                loading={loading}
                hasResults={Boolean(result && result.recommendations.length > 0)}
                autoReload={autoReload}
                onChange={handlePrefsChange}
                onToggleAutoReload={handleToggleAutoReload}
                onSubmit={() => {
                  if (moodDebounceRef.current !== null) {
                    window.clearTimeout(moodDebounceRef.current);
                    moodDebounceRef.current = null;
                  }
                  void runSelection(profile, settings, library, prefs, lang);
                }}
              />
            </aside>

            <section aria-labelledby="heading-cartelera" className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1
                    id="heading-cartelera"
                    className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight"
                  >
                    {t.today.heading}
                  </h1>
                  <p className="text-sm text-[var(--muted)] mt-0.5">
                    {result
                      ? t.today.subtitleWithResults(result.recommendations.length, result.candidateCount)
                      : t.today.subtitleEmpty}
                  </p>
                </div>

                {!settings.tmdbToken.trim() && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="rounded-lg border border-[var(--accent)]/60 bg-[var(--surface)] hover:border-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] cursor-pointer"
                  >
                    {t.today.connectTmdbCta}
                  </button>
                )}
              </div>

              {loading && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-[var(--accent)] bg-[var(--accent)]/12 p-4 flex items-start gap-3 text-sm"
                >
                  <Loader2
                    className="h-5 w-5 text-[var(--accent)] animate-spin shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="font-semibold text-[var(--text)]">
                      {t.searchBar.inProgressBannerTitle}
                    </p>
                    <p className="text-[var(--muted)]">
                      {t.searchBar.inProgressBannerDetail(
                        activeSourceLabel,
                        activeMediaLabel,
                        prefs.resultCount,
                      )}
                    </p>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[var(--danger)]/50 bg-[var(--danger-bg)] p-4 flex items-start gap-3 text-sm"
                >
                  <AlertCircle
                    className="h-5 w-5 text-[var(--danger)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--text)]">{t.today.errorHeading}</p>
                    <p className="text-[var(--muted)]">{errorMsg}</p>
                  </div>
                </div>
              )}

              {result?.notice && !errorMsg && (
                <div
                  role="status"
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]"
                >
                  {result.notice}
                </div>
              )}

              {!loading && result && result.recommendations.length === 0 && !errorMsg && (
                <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 space-y-3">
                  <p className="font-editorial text-xl font-semibold">{t.today.emptyTitle}</p>
                  <p className="text-sm text-[var(--muted)]">{t.today.emptyBody}</p>
                </div>
              )}

              {primaryPick && (
                <RecommendationCard
                  lang={lang}
                  recommendation={primaryPick}
                  rating={library.ratings[primaryPick.item.id]}
                  onWatchNow={handleWatchNow}
                  onMarkWatched={handleMarkWatched}
                  onDismiss={handleDismiss}
                  onHateIt={handleHateIt}
                  onRate={(item, value) => applyRating(item, value, false)}
                  onFavorite={(item) => applyRating(item, 5, true)}
                />
              )}

              {secondaryPicks.length > 0 && (
                <div className="grid grid-cols-1 gap-4">
                  {secondaryPicks.map((rec) => (
                    <RecommendationCard
                      key={rec.item.id}
                      lang={lang}
                      recommendation={rec}
                      rating={library.ratings[rec.item.id]}
                      onWatchNow={handleWatchNow}
                      onMarkWatched={handleMarkWatched}
                      onDismiss={handleDismiss}
                      onHateIt={handleHateIt}
                      onRate={(item, value) => applyRating(item, value, false)}
                      onFavorite={(item) => applyRating(item, 5, true)}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'library' && (
          <LibraryView
            lang={lang}
            library={library}
            tmdbToken={settings.tmdbToken}
            onAddWatching={(item) => {
              updateLibrary((prev) => ({
                ...prev,
                watching: [item, ...prev.watching.filter((w) => w.id !== item.id)],
              }));
              setToast({ message: t.toast.addedWatching(item.title) });
            }}
            onUpdateProgress={(id, progressLabel) =>
              updateLibrary((prev) => ({
                ...prev,
                watching: prev.watching.map((w) =>
                  w.id === id ? { ...w, progressLabel, updatedAt: new Date().toISOString() } : w,
                ),
              }))
            }
            onFinishWatching={(id) => {
              const target = library.watching.find((w) => w.id === id);
              updateLibrary((prev) => ({
                ...prev,
                watching: prev.watching.filter((w) => w.id !== id),
                watchedIds: prev.watchedIds.includes(id)
                  ? prev.watchedIds
                  : [...prev.watchedIds, id],
                watched: target
                  ? [
                      {
                        id: target.id,
                        title: target.title,
                        year: target.year,
                        mediaType: target.mediaType,
                        watchedAt: new Date().toISOString(),
                      },
                      ...prev.watched.filter((w) => w.id !== id),
                    ]
                  : prev.watched,
              }));
              if (target) {
                setToast({ message: t.toast.finished(target.title), undoWatchedId: id });
              }
            }}
            onRemoveWatching={(id) =>
              updateLibrary((prev) => ({
                ...prev,
                watching: prev.watching.filter((w) => w.id !== id),
              }))
            }
            onRateWatched={(entry, value) => applyRating(entry, value, false)}
            onFavoriteWatched={(entry) => applyRating(entry, 5, true)}
            onRestoreWatched={handleRestoreWatched}
            onRestoreDismissed={handleRestoreDismissed}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView lang={lang} profile={profile} onSaveProfile={handleSaveProfile} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            lang={lang}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onClearKeys={handleClearKeys}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border)] mt-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <span>{t.footer.left}</span>
          <span>{t.footer.right}</span>
        </div>
      </footer>
    </div>
  );
}
