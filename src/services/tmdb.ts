import {
  PLATFORMS,
  TMDB_PROVIDER_TO_PLATFORM,
  getTmdbGenreName,
  inferExcludedGenreIds,
  inferPreferredGenreIds,
} from '../data/platforms';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  CatalogItem,
  Language,
  MediaType,
  PlatformId,
  SelectionPreferences,
  TasteProfile,
} from '../types';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w342';

interface TmdbDiscoverItem {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  vote_average?: number;
  vote_count?: number;
  overview?: string;
  poster_path?: string | null;
}

interface TmdbDiscoverResponse {
  results?: TmdbDiscoverItem[];
}

interface TmdbWatchProvidersResponse {
  results?: {
    ES?: {
      flatrate?: Array<{ provider_id: number; provider_name: string }>;
    };
  };
}

interface TmdbDetailResponse {
  id: number;
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  'watch/providers'?: TmdbWatchProvidersResponse;
}

/**
 * Detecta si el usuario pegó un Read Access Token v4 (JWT largo) o una API Key v3 (32 hex).
 */
export function buildTmdbRequest(
  endpoint: string,
  params: Record<string, string>,
  tokenOrKey: string,
): { url: string; headers: Record<string, string> } {
  const clean = tokenOrKey.trim();
  const isV4Token = clean.length > 40 || clean.includes('.');
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== '') url.searchParams.set(k, v);
  }
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (isV4Token) {
    headers.Authorization = `Bearer ${clean}`;
  } else {
    url.searchParams.set('api_key', clean);
  }
  return { url: url.toString(), headers };
}

async function tmdbFetch<T>(
  endpoint: string,
  params: Record<string, string>,
  tokenOrKey: string,
  lang: Language = 'es',
  fetchImpl: typeof fetch = fetch,
): Promise<T> {
  const t = TRANSLATIONS[lang].tmdb;
  const { url, headers } = buildTmdbRequest(endpoint, params, tokenOrKey);
  const response = await fetchImpl(url, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(t.invalidToken401);
    }
    throw new Error(t.httpError(response.status));
  }
  return (await response.json()) as T;
}

export async function verifyTmdbToken(
  tokenOrKey: string,
  fetchImpl: typeof fetch = fetch,
  lang: Language = 'es',
): Promise<boolean> {
  const data = await tmdbFetch<{ success?: boolean }>(
    '/authentication',
    {},
    tokenOrKey,
    lang,
    fetchImpl,
  );
  return data.success !== false;
}

function getProviderIdsForProfile(profile: TasteProfile): number[] {
  return profile.plataformas
    .map((p) => PLATFORMS[p]?.tmdbProviderId)
    .filter((id): id is number => typeof id === 'number');
}

function mapFlatrateProviders(
  watchProviders: TmdbWatchProvidersResponse | undefined,
  activePlatforms: Set<PlatformId>,
): PlatformId[] {
  const flatrate = watchProviders?.results?.ES?.flatrate ?? [];
  const matched = new Set<PlatformId>();
  for (const entry of flatrate) {
    const mapped = TMDB_PROVIDER_TO_PLATFORM[entry.provider_id];
    if (mapped && activePlatforms.has(mapped)) {
      matched.add(mapped);
    }
  }
  return Array.from(matched);
}

function extractYear(dateStr?: string): number {
  if (!dateStr) return 0;
  const year = Number(dateStr.slice(0, 4));
  return Number.isFinite(year) ? year : 0;
}

export async function fetchTmdbCandidates(
  tokenOrKey: string,
  profile: TasteProfile,
  prefs: SelectionPreferences,
  excludedIds: Set<string>,
  fetchImpl: typeof fetch = fetch,
  lang: Language = 'es',
): Promise<CatalogItem[]> {
  const t = TRANSLATIONS[lang].tmdb;
  const tmdbLanguage = lang === 'en' ? 'en-US' : 'es-ES';
  const providerIds = getProviderIdsForProfile(profile);
  if (providerIds.length === 0) {
    throw new Error(t.noPlatformActive);
  }

  const activePlatforms = new Set(profile.plataformas);
  const excludedGenres = inferExcludedGenreIds(profile.lineasRojas);
  const preferredGenres = inferPreferredGenreIds(profile.generosPreferidos);
  const providerQuery = providerIds.join('|');
  const sortBy =
    prefs.mode === 'surprise' || prefs.energy === 'dense'
      ? 'vote_average.desc'
      : 'popularity.desc';

  const shouldQueryMovies =
    prefs.mediaFilter === 'movie' ||
    (prefs.mediaFilter === 'all' && prefs.timeBudget !== 'short');
  const shouldQueryTv = prefs.mediaFilter === 'tv' || prefs.mediaFilter === 'all';

  const pagesPerType =
    prefs.resultCount > 10
      ? prefs.mediaFilter === 'all'
        ? [1, 2]
        : [1, 2, 3]
      : prefs.resultCount > 6
        ? [1, 2]
        : [1];

  const baseParams: Record<string, string> = {
    language: tmdbLanguage,
    watch_region: 'ES',
    with_watch_providers: providerQuery,
    with_watch_monetization_types: profile.excluirAlquilerCompra ? 'flatrate' : 'flatrate|free|ads',
    sort_by: sortBy,
    'vote_count.gte': prefs.mode === 'surprise' ? '80' : '150',
    'vote_average.gte': prefs.energy === 'dense' ? '7.2' : '6.6',
  };

  if (excludedGenres.length > 0) {
    baseParams.without_genres = excludedGenres.join(',');
  }

  const requests: Array<Promise<{ mediaType: MediaType; results: TmdbDiscoverItem[] }>> = [];

  if (shouldQueryMovies) {
    const movieParams: Record<string, string> = { ...baseParams };
    if (prefs.timeBudget === 'medium') {
      movieParams['with_runtime.gte'] = '75';
      movieParams['with_runtime.lte'] = '125';
    } else if (prefs.timeBudget === 'short') {
      movieParams['with_runtime.lte'] = '95';
    }
    if (prefs.energy === 'unwind') {
      movieParams.with_genres = '35|80|53';
    } else if (preferredGenres.movie.length > 0 && prefs.mode !== 'surprise') {
      movieParams.with_genres = preferredGenres.movie.join('|');
    }

    for (const page of pagesPerType) {
      requests.push(
        tmdbFetch<TmdbDiscoverResponse>(
          '/discover/movie',
          { ...movieParams, page: String(page) },
          tokenOrKey,
          lang,
          fetchImpl,
        ).then((res) => ({ mediaType: 'movie' as const, results: res.results ?? [] })),
      );
    }
  }

  if (shouldQueryTv) {
    const tvParams: Record<string, string> = { ...baseParams };
    if (prefs.timeBudget === 'short') {
      tvParams['with_runtime.lte'] = '46';
    }
    if (prefs.energy === 'unwind') {
      tvParams.with_genres = '35|9648';
    } else if (preferredGenres.tv.length > 0 && prefs.mode !== 'surprise') {
      tvParams.with_genres = preferredGenres.tv.join('|');
    }

    for (const page of pagesPerType) {
      requests.push(
        tmdbFetch<TmdbDiscoverResponse>(
          '/discover/tv',
          { ...tvParams, page: String(page) },
          tokenOrKey,
          lang,
          fetchImpl,
        ).then((res) => ({ mediaType: 'tv' as const, results: res.results ?? [] })),
      );
    }
  }

  // En modo Sorpréndeme o Cine denso, si Filmin está activo, hacemos una pasada dedicada a Filmin
  if ((prefs.mode === 'surprise' || prefs.energy === 'dense') && activePlatforms.has('filmin')) {
    const filminParams: Record<string, string> = {
      ...baseParams,
      with_watch_providers: '63',
      'vote_count.gte': '40',
      'vote_average.gte': '7.1',
      page: '1',
    };
    const filminType: MediaType = shouldQueryMovies ? 'movie' : 'tv';
    requests.push(
      tmdbFetch<TmdbDiscoverResponse>(
        `/discover/${filminType}`,
        filminParams,
        tokenOrKey,
        lang,
        fetchImpl,
      ).then((res) => ({ mediaType: filminType, results: res.results ?? [] })),
    );
  }

  const settled = await Promise.all(requests);

  // Deduplicar y preseleccionar suficientes candidatos para cubrir hasta resultCount (hasta 20)
  const rawPool: Array<{ mediaType: MediaType; item: TmdbDiscoverItem }> = [];
  const seenKeys = new Set<string>();

  for (const batch of settled) {
    for (const item of batch.results) {
      const id = `tmdb-${batch.mediaType}-${item.id}`;
      if (seenKeys.has(id) || excludedIds.has(id)) continue;
      if (!item.overview?.trim()) continue;
      seenKeys.add(id);
      rawPool.push({ mediaType: batch.mediaType, item });
    }
  }

  const enrichLimit = Math.min(Math.max(prefs.resultCount + 12, 16), 36);
  const topToEnrich = rawPool.slice(0, enrichLimit);
  const enriched: Array<CatalogItem | null> = [];

  // Enriquecer en lotes de 10 para mantener velocidad sin saturar TMDB
  const batchSize = 10;
  for (let i = 0; i < topToEnrich.length; i += batchSize) {
    const slice = topToEnrich.slice(i, i + batchSize);
    const chunkResults = await Promise.all(
      slice.map(async ({ mediaType, item }): Promise<CatalogItem | null> => {
        try {
          const detail = await tmdbFetch<TmdbDetailResponse>(
            `/${mediaType}/${item.id}`,
            { language: tmdbLanguage, append_to_response: 'watch/providers' },
            tokenOrKey,
            lang,
            fetchImpl,
          );

          const platforms = mapFlatrateProviders(detail['watch/providers'], activePlatforms);
          if (platforms.length === 0) return null;

          const runtimeMinutes =
            mediaType === 'movie'
              ? detail.runtime && detail.runtime > 0
                ? detail.runtime
                : 105
              : detail.episode_run_time && detail.episode_run_time.length > 0
                ? detail.episode_run_time[0]
                : 45;

          const seasonsCount = detail.number_of_seasons;
          const runtimeLabel =
            mediaType === 'movie'
              ? `${runtimeMinutes} min`
              : t.seasonShort(seasonsCount ?? 1, runtimeMinutes);

          const genreIds = item.genre_ids ?? [];
          const genres = genreIds
            .map((gid) => getTmdbGenreName(gid, lang))
            .filter((name): name is string => Boolean(name));

          return {
            id: `tmdb-${mediaType}-${item.id}`,
            tmdbId: item.id,
            mediaType,
            title: (item.title ?? item.name ?? t.untitled).trim(),
            year: extractYear(item.release_date ?? item.first_air_date),
            platforms,
            runtimeMinutes,
            runtimeLabel,
            seasonsCount,
            genres,
            genreIds,
            voteAverage: item.vote_average ?? 0,
            voteCount: item.vote_count ?? 0,
            overview: item.overview?.trim() ?? '',
            posterUrl: item.poster_path ? `${TMDB_POSTER_BASE}${item.poster_path}` : undefined,
            source: 'tmdb',
          };
        } catch {
          return null;
        }
      }),
    );
    enriched.push(...chunkResults);
  }

  return enriched.filter((item): item is CatalogItem => item !== null);
}

export interface TmdbSearchResult {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  year: number;
  overview: string;
  posterUrl?: string;
}

export async function searchTmdbTitles(
  tokenOrKey: string,
  query: string,
  fetchImpl: typeof fetch = fetch,
  lang: Language = 'es',
): Promise<TmdbSearchResult[]> {
  const t = TRANSLATIONS[lang].tmdb;
  const clean = query.trim();
  if (!clean) return [];
  const data = await tmdbFetch<{ results?: Array<TmdbDiscoverItem & { media_type?: string }> }>(
    '/search/multi',
    { language: lang === 'en' ? 'en-US' : 'es-ES', query: clean, include_adult: 'false' },
    tokenOrKey,
    lang,
    fetchImpl,
  );

  return (data.results ?? [])
    .filter((entry) => entry.media_type === 'movie' || entry.media_type === 'tv')
    .slice(0, 6)
    .map((entry) => ({
      tmdbId: entry.id,
      mediaType: entry.media_type as MediaType,
      title: (entry.title ?? entry.name ?? t.untitled).trim(),
      year: extractYear(entry.release_date ?? entry.first_air_date),
      overview: entry.overview?.trim() ?? '',
      posterUrl: entry.poster_path ? `${TMDB_POSTER_BASE}${entry.poster_path}` : undefined,
    }));
}
