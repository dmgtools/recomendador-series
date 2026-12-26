import { getDemoCatalog } from '../data/demoCatalog';
import { PLATFORMS, inferExcludedGenreIds, inferPreferredGenreIds } from '../data/platforms';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  ApiSettings,
  CatalogItem,
  Language,
  LibraryState,
  MediaFilter,
  Recommendation,
  RecommendationResult,
  RecommendationSlot,
  SelectionPreferences,
  TasteProfile,
  WatchItem,
} from '../types';
import { fetchTmdbCandidates } from './tmdb';

function matchesMediaFilter(mediaType: CatalogItem['mediaType'], filter: MediaFilter): boolean {
  return filter === 'all' || mediaType === filter;
}

function watchItemToCatalogItem(watch: WatchItem, lang: Language): CatalogItem {
  const t = TRANSLATIONS[lang].recommender;
  return {
    id: watch.id,
    tmdbId: watch.tmdbId,
    mediaType: watch.mediaType,
    title: watch.title,
    year: watch.year,
    platforms: [watch.platform],
    runtimeMinutes: watch.runtimeMinutes,
    runtimeLabel:
      watch.mediaType === 'tv'
        ? `~${watch.runtimeMinutes} min/ep. · ${watch.progressLabel}`
        : `${watch.runtimeMinutes} min · ${watch.progressLabel}`,
    genres: [],
    genreIds: [],
    voteAverage: 8.0,
    voteCount: 500,
    overview: watch.overview || t.watchlistOverviewFallback,
    posterUrl: watch.posterUrl,
    source: 'watchlist',
    progressLabel: watch.progressLabel,
  };
}

function matchesTimeBudget(item: CatalogItem, timeBudget: SelectionPreferences['timeBudget']): boolean {
  if (timeBudget === 'any') return true;
  if (timeBudget === 'short') return item.runtimeMinutes <= 48;
  return item.runtimeMinutes >= 50 && item.runtimeMinutes <= 135;
}

function normalizeTitleKey(raw: string): string {
  return raw
    .replace(/\(\d{4}\)/g, '')
    .toLowerCase()
    .replace(/[^a-záéíóúñü0-9]+/g, ' ')
    .trim();
}

function buildGenrePreferenceWeights(library: LibraryState): Map<number, number> {
  const weights = new Map<number, number>();
  for (const [id, rating] of Object.entries(library.ratings)) {
    const meta = library.ratingMeta[id];
    if (!meta || !Array.isArray(meta.genreIds)) continue;

    let delta = 0;
    if (rating >= 5) delta = 7;
    else if (rating >= 4) delta = 4;
    else if (rating === 0) delta = -6;

    if (delta === 0) continue;
    for (const gid of meta.genreIds) {
      const current = weights.get(gid) ?? 0;
      weights.set(gid, Math.max(-18, Math.min(24, current + delta)));
    }
  }
  return weights;
}

function scoreCandidateLocally(
  item: CatalogItem,
  profile: TasteProfile,
  prefs: SelectionPreferences,
  learnedGenreWeights?: Map<number, number>,
): number {
  let score = item.voteAverage * 10;

  const preferred = inferPreferredGenreIds(profile.generosPreferidos);
  const targetGenres = item.mediaType === 'movie' ? preferred.movie : preferred.tv;
  for (const gid of item.genreIds) {
    if (targetGenres.includes(gid)) score += 9;
    const learned = learnedGenreWeights?.get(gid) ?? 0;
    if (learned !== 0) score += learned;
  }

  // Impulso suave si el título aparece como referencia o coincide en palabras clave con tus referentes
  const referenceList =
    item.mediaType === 'movie' ? profile.peliculasReferencia : profile.seriesReferencia;
  const refTokens = referenceList
    .flatMap((entry) => normalizeTitleKey(entry).split(' '))
    .filter((token) => token.length >= 5);
  if (refTokens.length > 0) {
    const haystack = `${item.title} ${item.overview}`.toLowerCase();
    for (const token of new Set(refTokens)) {
      if (haystack.includes(token)) score += 4;
    }
  }

  if (matchesTimeBudget(item, prefs.timeBudget)) {
    score += 18;
  } else {
    score -= 20;
  }

  if (prefs.energy === 'unwind') {
    if (item.genreIds.includes(35)) score += 16;
    if (item.runtimeMinutes <= 45) score += 10;
    if (item.runtimeMinutes > 140) score -= 14;
  } else if (prefs.energy === 'hooked') {
    if (item.genreIds.includes(53) || item.genreIds.includes(80) || item.genreIds.includes(9648)) {
      score += 15;
    }
    if (item.mediaType === 'tv') score += 6;
  } else if (prefs.energy === 'dense') {
    if (item.platforms.includes('filmin')) score += 14;
    if (item.genreIds.includes(878) || item.genreIds.includes(18)) score += 10;
  }

  if (prefs.mode === 'surprise') {
    if (item.platforms.includes('filmin')) score += 12;
    if (item.voteCount < 4500 && item.voteAverage >= 7.5) score += 11;
  }

  // Coincidencia sencilla con la nota rápida del usuario para hoy
  const noteTokens = prefs.moodNote
    .toLowerCase()
    .split(/[^a-záéíóúñü0-9]+/)
    .filter((token) => token.length >= 4);

  if (noteTokens.length > 0) {
    const haystack = `${item.title} ${item.overview} ${item.genres.join(' ')}`.toLowerCase();
    for (const token of noteTokens) {
      if (haystack.includes(token)) score += 14;
    }
  }

  return score;
}

function buildLocalReason(
  item: CatalogItem,
  slot: RecommendationSlot,
  prefs: SelectionPreferences,
  lang: Language,
): string {
  const t = TRANSLATIONS[lang].recommender;

  if (item.source === 'watchlist' && item.progressLabel) {
    return t.reasonWatchlist(item.progressLabel);
  }

  const platformName = PLATFORMS[item.platforms[0]]?.shortName ?? t.yourCatalog;
  const genreText = item.genres.slice(0, 2).join(t.andConnector).toLowerCase() || t.yourProfile;

  if (slot === 'alternative' && item.platforms.includes('filmin')) {
    return t.reasonFilmin(genreText, item.voteAverage.toFixed(1));
  }

  if (prefs.energy === 'unwind') {
    return t.reasonUnwind(genreText, platformName, item.runtimeLabel);
  }

  if (prefs.energy === 'dense') {
    return t.reasonDense(genreText, platformName, item.voteAverage.toFixed(1));
  }

  return t.reasonDefault(genreText, platformName, item.runtimeLabel);
}

export function rankLocally(
  candidates: CatalogItem[],
  profile: TasteProfile,
  prefs: SelectionPreferences,
  lang: Language = 'es',
  learnedGenreWeights?: Map<number, number>,
): Recommendation[] {
  const limit = Math.max(1, Math.min(prefs.resultCount || 6, 20));
  const redLineTitleKeys = new Set(
    profile.lineasRojas.map((line) => normalizeTitleKey(line)).filter((key) => key.length >= 3),
  );

  const scored = [...candidates]
    .filter((item) => matchesMediaFilter(item.mediaType, prefs.mediaFilter))
    .filter((item) => !redLineTitleKeys.has(normalizeTitleKey(item.title)))
    .map((item) => ({
      item,
      score: scoreCandidateLocally(item, profile, prefs, learnedGenreWeights),
    }))
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return [];

  const chosen: CatalogItem[] = [];
  const usedIds = new Set<string>();

  // 1. Primary: el mejor puntuado
  chosen.push(scored[0].item);
  usedIds.add(scored[0].item.id);

  // 2. Alternative: priorizar Filmin o plataforma distinta al primero si existe
  if (chosen.length < limit) {
    const firstPlatform = chosen[0].platforms[0];
    const altCandidate =
      scored.find(
        (entry) =>
          !usedIds.has(entry.item.id) &&
          (entry.item.platforms.includes('filmin') || entry.item.platforms[0] !== firstPlatform),
      ) ?? scored.find((entry) => !usedIds.has(entry.item.id));

    if (altCandidate) {
      chosen.push(altCandidate.item);
      usedIds.add(altCandidate.item.id);
    }
  }

  // 3. Wildcard: priorizar formato distinto (serie vs película) o siguiente mejor
  if (chosen.length < limit) {
    const firstType = chosen[0].mediaType;
    const wildCandidate =
      scored.find((entry) => !usedIds.has(entry.item.id) && entry.item.mediaType !== firstType) ??
      scored.find((entry) => !usedIds.has(entry.item.id));

    if (wildCandidate) {
      chosen.push(wildCandidate.item);
      usedIds.add(wildCandidate.item.id);
    }
  }

  // 4..N: completar hasta el número de resultados pedido por el usuario
  for (const entry of scored) {
    if (chosen.length >= limit) break;
    if (usedIds.has(entry.item.id)) continue;
    chosen.push(entry.item);
    usedIds.add(entry.item.id);
  }

  const slotTexts = TRANSLATIONS[lang].slots;

  return chosen.map((item, idx) => {
    const slot: RecommendationSlot =
      idx === 0 ? 'primary' : idx === 1 ? 'alternative' : idx === 2 ? 'wildcard' : 'extra';
    const slotLabel =
      slot === 'extra'
        ? slotTexts.extra(idx + 1)
        : slot === 'wildcard' && prefs.mode === 'resume'
          ? slotTexts.resumeWildcard
          : slotTexts[slot];

    return {
      item,
      slot,
      slotLabel,
      reason: buildLocalReason(item, slot, prefs, lang),
      engine: 'local',
    };
  });
}

export async function getRecommendations(
  profile: TasteProfile,
  settings: ApiSettings,
  library: LibraryState,
  prefs: SelectionPreferences,
  fetchImpl: typeof fetch = fetch,
  lang: Language = 'es',
): Promise<RecommendationResult> {
  const t = TRANSLATIONS[lang].recommender;
  const excludedIds = new Set<string>([
    ...library.watchedIds,
    ...library.watched.map((w) => w.id),
    ...library.dismissed.map((d) => d.id),
  ]);

  const activePlatforms = new Set(profile.plataformas);
  const excludedGenres = new Set(inferExcludedGenreIds(profile.lineasRojas));
  const redLineTitleKeys = new Set(
    profile.lineasRojas.map((line) => normalizeTitleKey(line)).filter((key) => key.length >= 3),
  );
  const learnedGenreWeights = buildGenrePreferenceWeights(library);
  const desiredCount = Math.max(1, Math.min(prefs.resultCount || 6, 20));

  // Modo «Retomar a medias»: usa primero la lista en curso del usuario
  if (prefs.mode === 'resume') {
    const watchingItems = library.watching
      .filter(
        (w) =>
          activePlatforms.has(w.platform) &&
          !excludedIds.has(w.id) &&
          matchesMediaFilter(w.mediaType, prefs.mediaFilter),
      )
      .map((w) => watchItemToCatalogItem(w, lang));

    if (watchingItems.length > 0) {
      const localPicks = rankLocally(watchingItems, profile, prefs, lang);
      return {
        recommendations: localPicks,
        source: 'watchlist',
        engine: 'local',
        candidateCount: watchingItems.length,
        notice: watchingItems.length < desiredCount ? t.watchlistFewNotice : undefined,
      };
    }
  }

  let candidates: CatalogItem[] = [];
  let source: 'tmdb' | 'demo' = 'demo';
  let notice: string | undefined;

  if (settings.tmdbToken.trim()) {
    try {
      candidates = await fetchTmdbCandidates(
        settings.tmdbToken,
        profile,
        prefs,
        excludedIds,
        fetchImpl,
        lang,
      );
      source = 'tmdb';
      if (candidates.length === 0) {
        notice = t.tmdbEmptyNotice;
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : t.tmdbErrorFallback;
      throw new Error(msg);
    }
  } else {
    candidates = getDemoCatalog(lang).filter((item) => {
      if (excludedIds.has(item.id)) return false;
      if (redLineTitleKeys.has(normalizeTitleKey(item.title))) return false;
      if (!matchesMediaFilter(item.mediaType, prefs.mediaFilter)) return false;
      if (!item.platforms.some((p) => activePlatforms.has(p))) return false;
      if (item.genreIds.some((gid) => excludedGenres.has(gid))) return false;
      return true;
    });
    source = 'demo';
    notice = t.demoNotice;
  }

  // Filtrado por líneas rojas de títulos también sobre resultados de TMDB
  const safeCandidates = candidates.filter(
    (item) => !redLineTitleKeys.has(normalizeTitleKey(item.title)),
  );

  // Filtrado suave por duración (si deja menos de los pedidos, mantenemos todos y lo penalizamos en el ranking)
  const timeFiltered = safeCandidates.filter((item) => matchesTimeBudget(item, prefs.timeBudget));
  const poolForRanking = timeFiltered.length >= desiredCount ? timeFiltered : safeCandidates;

  // Preselección determinista de los mejores candidatos
  const preRanked = [...poolForRanking]
    .sort(
      (a, b) =>
        scoreCandidateLocally(b, profile, prefs, learnedGenreWeights) -
        scoreCandidateLocally(a, profile, prefs, learnedGenreWeights),
    )
    .slice(0, Math.max(desiredCount * 2, 24));

  if (preRanked.length === 0) {
    return {
      recommendations: [],
      source,
      engine: 'local',
      candidateCount: 0,
      notice: notice ?? t.noCandidatesNotice,
    };
  }

  return {
    recommendations: rankLocally(preRanked, profile, prefs, lang, learnedGenreWeights),
    source,
    engine: 'local',
    candidateCount: poolForRanking.length,
    notice,
  };
}
