import {
  AlertCircle,
  Clapperboard,
  Film,
  ListVideo,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
  Undo2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LibraryView } from './components/LibraryView';
import { ProfileView } from './components/ProfileView';
import { RecommendationCard } from './components/RecommendationCard';
import { SelectorPanel } from './components/SelectorPanel';
import { SettingsView } from './components/SettingsView';
import { getRecommendations } from './services/recommender';
import {
  clearApiKeys,
  loadLibrary,
  loadProfile,
  loadSettings,
  loadTheme,
  saveLibrary,
  saveProfile,
  saveSettings,
  saveTheme,
} from './services/storage';
import type {
  ApiSettings,
  CatalogItem,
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
}

const INITIAL_PREFS: SelectionPreferences = {
  timeBudget: 'medium',
  energy: 'hooked',
  mode: 'new',
  moodNote: '',
};

export default function App() {
  const [theme, setTheme] = useState<ThemePreference>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [profile, setProfile] = useState<TasteProfile>(() => loadProfile());
  const [settings, setSettings] = useState<ApiSettings>(() => loadSettings());
  const [library, setLibrary] = useState<LibraryState>(() => loadLibrary());
  const [prefs, setPrefs] = useState<SelectionPreferences>(INITIAL_PREFS);

  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  const savedIds = useMemo(
    () => new Set(library.savedForLater.map((item) => item.id)),
    [library.savedForLater],
  );

  const runSelection = useCallback(
    async (
      currentProfile: TasteProfile,
      currentSettings: ApiSettings,
      currentLibrary: LibraryState,
      currentPrefs: SelectionPreferences,
    ) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await getRecommendations(
          currentProfile,
          currentSettings,
          currentLibrary,
          currentPrefs,
          fetch,
          (resolvedModel) => {
            setSettings((prev) => {
              if (prev.geminiModel === resolvedModel) return prev;
              const updated = { ...prev, geminiModel: resolvedModel };
              saveSettings(updated);
              return updated;
            });
          },
        );
        setResult(res);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'No se pudieron obtener recomendaciones en este momento.',
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void runSelection(profile, settings, library, prefs);
    // Solo la carga inicial para tener una selección lista al abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateLibrary(updater: (prev: LibraryState) => LibraryState) {
    setLibrary((prev) => {
      const next = updater(prev);
      saveLibrary(next);
      return next;
    });
  }

  function handleWatchNow(item: CatalogItem) {
    const newWatch: WatchItem = {
      id: item.id,
      tmdbId: item.tmdbId,
      mediaType: item.mediaType,
      title: item.title,
      year: item.year,
      platform: item.platforms[0] ?? 'netflix',
      progressLabel: item.progressLabel ?? (item.mediaType === 'tv' ? 'T1 · Ep 1' : 'Empezada'),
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

    setToast({ message: `«${item.title}» añadida a tu lista En curso.` });
  }

  function handleSaveLater(item: CatalogItem) {
    updateLibrary((prev) => ({
      ...prev,
      savedForLater: prev.savedForLater.some((s) => s.id === item.id)
        ? prev.savedForLater
        : [item, ...prev.savedForLater],
    }));
    setToast({ message: `«${item.title}» guardada para otro día.` });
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
      message: `«${item.title}» descartada para siempre.`,
      undoDismissId: item.id,
    });
    void runSelection(profile, settings, nextLibrary, prefs);
  }

  function handleRestoreDismissed(id: string) {
    const restored = library.dismissed.find((d) => d.id === id);
    const nextLibrary: LibraryState = {
      ...library,
      dismissed: library.dismissed.filter((d) => d.id !== id),
    };
    setLibrary(nextLibrary);
    saveLibrary(nextLibrary);
    setToast(
      restored ? { message: `«${restored.title}» restaurada al catálogo.` } : null,
    );
    if (activeTab === 'today') {
      void runSelection(profile, settings, nextLibrary, prefs);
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
    setSettings({ tmdbToken: '', geminiApiKey: '', geminiModel: settings.geminiModel });
  }

  const primaryPick = result?.recommendations[0];
  const secondaryPicks = result?.recommendations.slice(1) ?? [];

  const sourceBadge = settings.tmdbToken.trim()
    ? settings.geminiApiKey.trim()
      ? 'TMDB ES + Gemini'
      : 'TMDB ES + Motor local'
    : 'Modo demostración';

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof Film; badge?: number }> = [
    { id: 'today', label: 'Hoy', icon: Film },
    { id: 'library', label: 'En curso', icon: ListVideo, badge: library.watching.length },
    { id: 'profile', label: 'Mi perfil', icon: SlidersHorizontal },
    { id: 'settings', label: 'Ajustes', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>

      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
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

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="sm:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-1.5">
            <nav
              aria-label="Navegación principal"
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

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="hidden sm:inline-flex ml-1 h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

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
                  Deshacer
                </button>
              )}
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs text-[var(--muted)] hover:text-[var(--text)] cursor-pointer px-1"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        {activeTab === 'today' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 lg:sticky lg:top-20">
              <SelectorPanel
                prefs={prefs}
                loading={loading}
                hasResults={Boolean(result && result.recommendations.length > 0)}
                onChange={setPrefs}
                onSubmit={() => void runSelection(profile, settings, library, prefs)}
              />
            </aside>

            <section aria-labelledby="heading-cartelera" className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1
                    id="heading-cartelera"
                    className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight"
                  >
                    Tu cartelera de hoy
                  </h1>
                  <p className="text-sm text-[var(--muted)] mt-0.5">
                    {result
                      ? `3 propuestas filtradas sobre ${result.candidateCount} candidatos en tus plataformas.`
                      : 'Ajusta el selector para recibir tres opciones sin ruido.'}
                  </p>
                </div>

                {!settings.tmdbToken.trim() && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="rounded-lg border border-[var(--accent)]/60 bg-[var(--surface)] hover:border-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] cursor-pointer"
                  >
                    Conectar catálogo real (TMDB)
                  </button>
                )}
              </div>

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
                    <p className="font-semibold text-[var(--text)]">No se pudo completar la consulta</p>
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
                  <p className="font-editorial text-xl font-semibold">
                    No quedan títulos que encajen con estos filtros
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    Prueba a cambiar la duración a «Sin límite», activar más plataformas en tu perfil
                    o restaurar algún título desde la pestaña «En curso».
                  </p>
                </div>
              )}

              {primaryPick && (
                <RecommendationCard
                  recommendation={primaryPick}
                  isSaved={savedIds.has(primaryPick.item.id)}
                  onWatchNow={handleWatchNow}
                  onSaveLater={handleSaveLater}
                  onDismiss={handleDismiss}
                />
              )}

              {secondaryPicks.length > 0 && (
                <div className="grid grid-cols-1 gap-4">
                  {secondaryPicks.map((rec) => (
                    <RecommendationCard
                      key={rec.item.id}
                      recommendation={rec}
                      isSaved={savedIds.has(rec.item.id)}
                      onWatchNow={handleWatchNow}
                      onSaveLater={handleSaveLater}
                      onDismiss={handleDismiss}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'library' && (
          <LibraryView
            library={library}
            tmdbToken={settings.tmdbToken}
            onAddWatching={(item) => {
              updateLibrary((prev) => ({
                ...prev,
                watching: [item, ...prev.watching.filter((w) => w.id !== item.id)],
              }));
              setToast({ message: `«${item.title}» añadida a En curso.` });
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
              }));
              if (target) {
                setToast({ message: `«${target.title}» marcada como terminada.` });
              }
            }}
            onRemoveWatching={(id) =>
              updateLibrary((prev) => ({
                ...prev,
                watching: prev.watching.filter((w) => w.id !== id),
              }))
            }
            onMoveSavedToWatching={handleWatchNow}
            onRemoveSaved={(id) =>
              updateLibrary((prev) => ({
                ...prev,
                savedForLater: prev.savedForLater.filter((s) => s.id !== id),
              }))
            }
            onRestoreDismissed={handleRestoreDismissed}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView profile={profile} onSaveProfile={handleSaveProfile} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onClearKeys={handleClearKeys}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border)] mt-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <span>Cartelera · dmgtools · Datos de catálogo proporcionados por TMDB (región ES)</span>
          <span>Las claves y preferencias permanecen exclusivamente en tu navegador.</span>
        </div>
      </footer>
    </div>
  );
}
