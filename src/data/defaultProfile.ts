import type { PlatformId, TasteProfile } from '../types';
import { PLATFORMS } from './platforms';

export const DEFAULT_PROFILE: TasteProfile = {
  version: 1,
  region: 'ES',
  plataformas: ['netflix', 'prime', 'filmin', 'skyshowtime', 'max', 'youtube'],
  generosPreferidos: [
    'Ciencia ficción',
    'Suspense y thriller',
    'Crimen y drama adulto',
    'Comedia inteligente',
  ],
  peliculasReferencia: [
    'La llegada (Arrival, 2016)',
    'Prisioneros (2013)',
    'Zodiac (2007)',
  ],
  seriesReferencia: [
    'Chernobyl',
    'Severance',
    'Fargo',
  ],
  queValoro:
    'Guiones sólidos, buena dirección, ritmo con tensión y personajes con matices.',
  lineasRojas: [
    'Reality shows y telerrealidad',
    'Contenido infantil o familiar',
    'Comedia romántica convencional',
  ],
  excluirAlquilerCompra: true,
};

function sanitizeStringArray(input: unknown, maxItems = 30, maxLen = 120): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function normalizeProfile(raw: unknown): TasteProfile {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROFILE };
  }

  const obj = raw as Record<string, unknown>;
  const validPlatformIds = new Set(Object.keys(PLATFORMS));

  const plataformasRaw = Array.isArray(obj.plataformas)
    ? obj.plataformas.filter(
        (p): p is PlatformId => typeof p === 'string' && validPlatformIds.has(p),
      )
    : [];

  return {
    version: 1,
    region: 'ES',
    plataformas: plataformasRaw.length > 0 ? Array.from(new Set(plataformasRaw)) : DEFAULT_PROFILE.plataformas,
    generosPreferidos:
      sanitizeStringArray(obj.generosPreferidos).length > 0
        ? sanitizeStringArray(obj.generosPreferidos)
        : DEFAULT_PROFILE.generosPreferidos,
    peliculasReferencia: sanitizeStringArray(obj.peliculasReferencia),
    seriesReferencia: sanitizeStringArray(obj.seriesReferencia),
    queValoro:
      typeof obj.queValoro === 'string' && obj.queValoro.trim()
        ? obj.queValoro.trim().slice(0, 500)
        : DEFAULT_PROFILE.queValoro,
    lineasRojas: sanitizeStringArray(obj.lineasRojas),
    excluirAlquilerCompra:
      typeof obj.excluirAlquilerCompra === 'boolean' ? obj.excluirAlquilerCompra : true,
  };
}
