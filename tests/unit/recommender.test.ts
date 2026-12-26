import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE } from '../../src/data/defaultProfile';
import { DEMO_CATALOG } from '../../src/data/demoCatalog';
import { getRecommendations, rankLocally } from '../../src/services/recommender';
import {
  DEFAULT_LIBRARY,
  DEFAULT_SETTINGS,
  loadLanguage,
  loadSettings,
  loadTheme,
  saveLanguage,
  saveSettings,
  saveTheme,
} from '../../src/services/storage';
import type { LibraryState, SelectionPreferences } from '../../src/types';

const PREFS: SelectionPreferences = {
  mediaFilter: 'all',
  resultCount: 3,
  timeBudget: 'medium',
  energy: 'hooked',
  mode: 'new',
  moodNote: '',
};

describe('recommender — motor local determinista, filtros e idioma', () => {
  it('devuelve hasta 3 recomendaciones distintas en modo demostración sin claves', async () => {
    const result = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, DEFAULT_LIBRARY, PREFS);

    expect(result.source).toBe('demo');
    expect(result.engine).toBe('local');
    expect(result.recommendations).toHaveLength(3);
    const ids = new Set(result.recommendations.map((r) => r.item.id));
    expect(ids.size).toBe(3);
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
    expect(result.notice).toContain('Demo mode');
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
    expect(result.recommendations).toHaveLength(3);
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

      // Idioma por defecto: español
      expect(loadLanguage()).toBe('es');
      saveLanguage('en');
      expect(loadLanguage()).toBe('en');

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
