import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE } from '../../src/data/defaultProfile';
import { DEMO_CATALOG } from '../../src/data/demoCatalog';
import { getRecommendations, rankLocally } from '../../src/services/recommender';
import { DEFAULT_LIBRARY, DEFAULT_SETTINGS } from '../../src/services/storage';
import type { LibraryState, SelectionPreferences } from '../../src/types';

const PREFS: SelectionPreferences = {
  timeBudget: 'medium',
  energy: 'hooked',
  mode: 'new',
  moodNote: '',
};

describe('recommender — selección local y respaldo seguro', () => {
  it('devuelve hasta 3 recomendaciones distintas en modo demostración sin claves', async () => {
    const result = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, DEFAULT_LIBRARY, PREFS);

    expect(result.source).toBe('demo');
    expect(result.engine).toBe('local');
    expect(result.recommendations).toHaveLength(3);
    const ids = new Set(result.recommendations.map((r) => r.item.id));
    expect(ids.size).toBe(3);
  });

  it('excluye títulos descartados y ya vistos', async () => {
    const first = rankLocally(DEMO_CATALOG, DEFAULT_PROFILE, PREFS)[0];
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
    };

    const result = await getRecommendations(DEFAULT_PROFILE, DEFAULT_SETTINGS, library, PREFS);
    expect(result.recommendations.some((r) => r.item.id === first.item.id)).toBe(false);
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
    expect(result.recommendations).toHaveLength(1);
    expect(result.recommendations[0].item.title).toBe('Serie de prueba en curso');
  });

  it('cae al motor local si Gemini devuelve una respuesta comprometida o inválida', async () => {
    const fakeFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      recommendations: [
                        { candidateId: 'id-falso-inyectado', slot: 'primary', reason: 'Hack' },
                      ],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );

    const result = await getRecommendations(
      DEFAULT_PROFILE,
      { ...DEFAULT_SETTINGS, geminiApiKey: 'test-key-not-real' },
      DEFAULT_LIBRARY,
      PREFS,
      fakeFetch,
    );

    expect(result.engine).toBe('local');
    expect(result.recommendations).toHaveLength(3);
    expect(result.notice).toContain('selección local');
  });
});
