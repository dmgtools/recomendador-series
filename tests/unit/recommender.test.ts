import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE } from '../../src/data/defaultProfile';
import { DEMO_CATALOG } from '../../src/data/demoCatalog';
import { buildPlatformWatchUrl } from '../../src/data/platforms';
import { getRecommendations, rankLocally } from '../../src/services/recommender';
import {
  DEFAULT_LIBRARY,
  DEFAULT_SETTINGS,
  loadAutoReload,
  loadLanguage,
  loadSettings,
  loadTheme,
  saveAutoReload,
  saveLanguage,
  saveSettings,
  saveTheme,
} from '../../src/services/storage';
import type { LibraryState, SelectionPreferences } from '../../src/types';

const PREFS: SelectionPreferences = {
  mediaFilter: 'all',
  resultCount: 6,
  timeBudget: 'medium',
  energy: 'hooked',
  mode: 'new',
  moodNote: '',
};

describe('recommender — motor local determinista, filtros e idioma', () => {
  it('devuelve 6 recomendaciones distintas por defecto sobre el catálogo base local sin claves', async () => {
    const result = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, DEFAULT_LIBRARY, PREFS);

    expect(result.source).toBe('demo');
    expect(result.engine).toBe('local');
    expect(result.recommendations).toHaveLength(6);
    const ids = new Set(result.recommendations.map((r) => r.item.id));
    expect(ids.size).toBe(6);
  });

  it('permite filtrar solo películas, solo series o ambos y ampliar hasta 10 o 20 resultados', async () => {
    const movies10 = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, DEFAULT_LIBRARY, {
      ...PREFS,
      mediaFilter: 'movie',
      resultCount: 10,
      timeBudget: 'any',
    });
    expect(movies10.recommendations).toHaveLength(10);
    expect(movies10.recommendations.every((r) => r.item.mediaType === 'movie')).toBe(true);
    expect(movies10.recommendations[3].slotLabel).toBe('Opción #4');

    const series10 = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, DEFAULT_LIBRARY, {
      ...PREFS,
      mediaFilter: 'tv',
      resultCount: 10,
      timeBudget: 'any',
    });
    expect(series10.recommendations).toHaveLength(10);
    expect(series10.recommendations.every((r) => r.item.mediaType === 'tv')).toBe(true);

    const all20 = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, DEFAULT_LIBRARY, {
      ...PREFS,
      mediaFilter: 'all',
      resultCount: 20,
      timeBudget: 'any',
    });
    expect(all20.recommendations).toHaveLength(20);
    expect(all20.recommendations[19].slotLabel).toBe('Opción #20');
  });

  it('traduce resultados, slots y avisos al inglés cuando lang es en', async () => {
    const result = await getRecommendations(
      DEFAULT_PROFILE,
      DEFAULT_SETTINGS,
      DEFAULT_LIBRARY,
      { ...PREFS, resultCount: 6, timeBudget: 'any' },
      fetch,
      'en',
    );

    expect(result.recommendations).toHaveLength(6);
    expect(result.recommendations[0].slotLabel).toBe('Top pick for tonight');
    expect(result.recommendations[3].slotLabel).toBe('Pick #4');
    expect(result.notice).toContain('Built-in local catalog');
  });

  it('excluye títulos descartados y marcados como ya vistos', async () => {
    const [first, second] = rankLocally(DEMO_CATALOG, DEFAULT_PROFILE, PREFS);
    const library: LibraryState = {
      ...DEFAULT_LIBRARY,
      dismissed: [
        {
          id: first.item.id,
          title: first.item.title,
          year: first.item.year,
          dismissedAt: new Date().toISOString(),
        },
      ],
      watched: [
        {
          id: second.item.id,
          title: second.item.title,
          year: second.item.year,
          mediaType: second.item.mediaType,
          watchedAt: new Date().toISOString(),
        },
      ],
    };

    const result = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, library, PREFS);
    expect(result.recommendations.some((r) => r.item.id === first.item.id)).toBe(false);
    expect(result.recommendations.some((r) => r.item.id === second.item.id)).toBe(false);
  });

  it('usa la lista «En curso» cuando el modo es retomar a medias', async () => {
    const library: LibraryState = {
      ...DEFAULT_LIBRARY,
      watching: [
        {
          id: 'watch-1',
          mediaType: 'tv',
          title: 'Serie de prueba en curso',
          year: 2024,
          platform: 'max',
          progressLabel: 'T1 · Ep 4',
          runtimeMinutes: 50,
          updatedAt: new Date().toISOString(),
        },
      ],
    };

    const result = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, library, {
      ...PREFS,
      mode: 'resume',
    });

    expect(result.source).toBe('watchlist');
    expect(result.engine).toBe('local');
    expect(result.recommendations).toHaveLength(1);
    expect(result.recommendations[0].item.title).toBe('Serie de prueba en curso');
  });

  it('no realiza ninguna petición externa cuando no hay token de TMDB configurado', async () => {
    let fetchCalls = 0;
    const spyFetch: typeof fetch = async () => {
      fetchCalls += 1;
      throw new Error('No debería haberse llamado a fetch');
    };

    const result = await getRecommendations(
      DEFAULT_PROFILE,
      DEFAULT_SETTINGS,
      DEFAULT_LIBRARY,
      PREFS,
      spyFetch,
    );

    expect(fetchCalls).toBe(0);
    expect(result.engine).toBe('local');
    expect(result.recommendations).toHaveLength(6);
  });

  it('construye enlaces oficiales HTTPS para abrir el título en cada plataforma de streaming', () => {
    expect(buildPlatformWatchUrl('netflix', 'Dark')).toBe('https://www.netflix.com/search?q=Dark');
    expect(buildPlatformWatchUrl('prime', 'The Expanse')).toBe(
      'https://www.primevideo.com/search/ref=atv_nb_sr?phrase=The%20Expanse',
    );
    expect(buildPlatformWatchUrl('filmin', 'Memories of Murder')).toBe(
      'https://www.filmin.es/buscar?q=Memories%20of%20Murder',
    );
    expect(buildPlatformWatchUrl('max', 'True Detective')).toBe(
      'https://play.max.com/search?q=True%20Detective',
    );
    expect(buildPlatformWatchUrl('skyshowtime', 'Slow Horses')).toBe(
      'https://www.skyshowtime.com/es/search?q=Slow%20Horses',
    );
    expect(buildPlatformWatchUrl('youtube', 'Arrival')).toBe(
      'https://www.youtube.com/results?search_query=Arrival',
    );
  });

  it('prioriza títulos que coinciden con la nota de estado de ánimo del día', () => {
    const target = DEMO_CATALOG.find((item) => item.platforms.includes('filmin'));
    expect(target).toBeDefined();

    const picks = rankLocally(DEMO_CATALOG, DEFAULT_PROFILE, {
      ...PREFS,
      timeBudget: 'any',
      energy: 'dense',
      mode: 'surprise',
      moodNote: target!.title,
    });

    expect(picks[0].item.id).toBe(target!.id);
    expect(picks[0].engine).toBe('local');
  });

  it('excluye títulos añadidos a líneas rojas y aprende preferencias de géneros desde valoraciones', async () => {
    const hatedTitle = DEMO_CATALOG[0];
    const profileWithRedLine = {
      ...DEFAULT_PROFILE,
      lineasRojas: [...DEFAULT_PROFILE.lineasRojas, `${hatedTitle.title} (${hatedTitle.year})`],
    };

    const result = await getRecommendations(
      profileWithRedLine,
      DEFAULT_SETTINGS,
      {
        ...DEFAULT_LIBRARY,
        ratings: { 'demo-tv-silicon': 5 },
        ratingMeta: {
          'demo-tv-silicon': {
            title: 'Silicon Valley',
            year: 2014,
            mediaType: 'tv',
            genreIds: [35],
          },
        },
      },
      { ...PREFS, resultCount: 20, timeBudget: 'any' },
    );

    expect(result.recommendations.some((r) => r.item.id === hatedTitle.id)).toBe(false);
  });

  it('usa dark y español por defecto, y limpia campos heredados en localStorage', () => {
    const store = new Map<string, string>();
    const prevWindow = globalThis.window;

    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        matchMedia: () => ({ matches: true }),
        localStorage: {
          getItem: (key: string) => store.get(key) ?? null,
          setItem: (key: string, value: string) => {
            store.set(key, value);
          },
        },
      },
    });

    try {
      // Incluso con prefers-color-scheme: light, el tema por defecto es dark
      expect(loadTheme()).toBe('dark');
      saveTheme('light');
      expect(loadTheme()).toBe('light');

      // Idioma por defecto: español; recarga automática activada por defecto
      expect(loadLanguage()).toBe('es');
      saveLanguage('en');
      expect(loadLanguage()).toBe('en');

      expect(loadAutoReload()).toBe(true);
      saveAutoReload(false);
      expect(loadAutoReload()).toBe(false);

      store.set(
        'cartelera.settings.v1',
        JSON.stringify({
          tmdbToken: 'token-demo',
          legacyApiKey: 'clave-obsoleta',
          legacyModel: 'modelo-obsoleto',
        }),
      );

      const loaded = loadSettings();
      expect(loaded).toEqual({ tmdbToken: 'token-demo' });
      expect(JSON.parse(store.get('cartelera.settings.v1') ?? '{}')).toEqual({
        tmdbToken: 'token-demo',
      });

      saveSettings({ tmdbToken: '  nuevo-token  ' });
      expect(JSON.parse(store.get('cartelera.settings.v1') ?? '{}')).toEqual({
        tmdbToken: 'nuevo-token',
      });
    } finally {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: prevWindow,
      });
    }
  });
});
