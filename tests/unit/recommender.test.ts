import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE } from '../../src/data/defaultProfile';
import { DEMO_CATALOG } from '../../src/data/demoCatalog';
import {
  DEFAULT_GEMINI_MODEL,
  resolveSafeModelName,
} from '../../src/services/gemini';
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

  it('recupera automáticamente ante HTTP 404 descubriendo modelos activos y filtra partes thought', async () => {
    const validIds = DEMO_CATALOG.filter(
      (item) => item.runtimeMinutes >= 50 && item.runtimeMinutes <= 135,
    )
      .slice(0, 3)
      .map((item) => item.id);
    const seenUrls: string[] = [];
    let resolvedModel = '';

    const fakeFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      seenUrls.push(url);
      const headers = new Headers(init?.headers);
      expect(headers.get('x-goog-api-key')).toBe('test-key-not-real');
      expect(url).not.toContain('test-key-not-real');

      if (url.includes('/gemini-flash-latest:generateContent')) {
        return new Response(JSON.stringify({ error: { message: 'Model not found' } }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.includes('/v1beta/models?pageSize=100')) {
        return new Response(
          JSON.stringify({
            models: [
              {
                name: 'models/gemini-embedding-001',
                displayName: 'Embedding',
                supportedGenerationMethods: ['embedContent', 'generateContent'],
              },
              {
                name: 'models/gemini-3.5-flash-lite',
                displayName: 'Gemini 3.5 Flash-Lite',
                supportedGenerationMethods: ['generateContent'],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.includes('/gemini-3.5-flash-lite:generateContent')) {
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    { thought: true, text: 'Razonamiento interno del modelo' },
                    {
                      text: JSON.stringify({
                        recommendations: [
                          { candidateId: validIds[0], slot: 'primary', reason: 'Encaje directo.' },
                          { candidateId: validIds[1], slot: 'alternative', reason: 'Buena alternativa.' },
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
      }

      return new Response('Not found', { status: 404 });
    };

    const result = await getRecommendations(
      DEFAULT_PROFILE,
      { ...DEFAULT_SETTINGS, geminiApiKey: 'test-key-not-real', geminiModel: 'gemini-2.5-flash' },
      DEFAULT_LIBRARY,
      PREFS,
      fakeFetch,
      (model) => {
        resolvedModel = model;
      },
    );

    expect(result.engine).toBe('gemini');
    expect(result.recommendations).toHaveLength(2);
    expect(resolvedModel).toBe('gemini-3.5-flash-lite');
    expect(seenUrls.some((u) => u.includes('/v1beta/models?pageSize=100'))).toBe(true);
  });

  it('conmuta automáticamente a un modelo alternativo ante HTTP 503 por saturación', async () => {
    const validIds = DEMO_CATALOG.filter(
      (item) => item.runtimeMinutes >= 50 && item.runtimeMinutes <= 135,
    )
      .slice(0, 3)
      .map((item) => item.id);
    const triedModels: string[] = [];

    const fakeFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes('/gemini-flash-latest:generateContent')) {
        triedModels.push('gemini-flash-latest');
        return new Response(JSON.stringify({ error: { message: 'Overloaded' } }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('/v1beta/models?pageSize=100')) {
        return new Response(
          JSON.stringify({
            models: [
              {
                name: 'models/gemini-3.5-flash-lite',
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/gemini-3.8-flash',
                supportedGenerationMethods: ['generateContent'],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/gemini-3.5-flash-lite:generateContent')) {
        triedModels.push('gemini-3.5-flash-lite');
        return new Response(JSON.stringify({ error: { message: 'Still busy' } }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('/gemini-3.8-flash:generateContent')) {
        triedModels.push('gemini-3.8-flash');
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        recommendations: [
                          { candidateId: validIds[0], slot: 'primary', reason: 'Directa.' },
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
      }
      return new Response('Not found', { status: 404 });
    };

    const result = await getRecommendations(
      DEFAULT_PROFILE,
      { ...DEFAULT_SETTINGS, geminiApiKey: 'test-key-not-real', geminiModel: 'gemini-flash-latest' },
      DEFAULT_LIBRARY,
      PREFS,
      fakeFetch,
    );

    expect(result.engine).toBe('gemini');
    expect(result.recommendations).toHaveLength(1);
    expect(triedModels).toEqual(['gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-3.8-flash']);
  });

  it('bloquea nombres de modelo inseguros o incompatibles en resolveSafeModelName', () => {
    expect(resolveSafeModelName('../other/endpoint?key=1')).toBe(DEFAULT_GEMINI_MODEL);
    expect(resolveSafeModelName('gemini-embedding-001')).toBe(DEFAULT_GEMINI_MODEL);
    expect(resolveSafeModelName('imagen-3.0-generate')).toBe(DEFAULT_GEMINI_MODEL);
    expect(resolveSafeModelName('gemini-3.5-flash-lite')).toBe('gemini-3.5-flash-lite');
  });
});
