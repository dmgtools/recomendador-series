import { DEMO_CATALOG } from '../data/demoCatalog';
import { PLATFORMS, inferExcludedGenreIds, inferPreferredGenreIds } from '../data/platforms';
import type {
  ApiSettings,
  CatalogItem,
  LibraryState,
  Recommendation,
  RecommendationResult,
  RecommendationSlot,
  SelectionPreferences,
  TasteProfile,
  WatchItem,
} from '../types';
import { rankWithGemini } from './gemini';
import { SLOT_LABELS } from './promptSafety';
import { fetchTmdbCandidates } from './tmdb';

function watchItemToCatalogItem(watch: WatchItem): CatalogItem {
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
    overview: watch.overview || 'Título de tu lista «En curso» pendiente de retomar.',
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

function scoreCandidateLocally(
  item: CatalogItem,
  profile: TasteProfile,
  prefs: SelectionPreferences,
): number {
  let score = item.voteAverage * 10;

  const preferred = inferPreferredGenreIds(profile.generosPreferidos);
  const targetGenres = item.mediaType === 'movie' ? preferred.movie : preferred.tv;
  for (const gid of item.genreIds) {
    if (targetGenres.includes(gid)) score += 9;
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
): string {
  if (item.source === 'watchlist' && item.progressLabel) {
    return `Ya la tienes empezada (${item.progressLabel}) y encaja con el tiempo que tienes hoy.`;
  }

  const platformName = PLATFORMS[item.platforms[0]]?.shortName ?? 'tu catálogo';
  const genreText = item.genres.slice(0, 2).join(' y ').toLowerCase() || 'tu perfil';

  if (slot === 'alternative' && item.platforms.includes('filmin')) {
    return `Joya de ${genreText} en Filmin con nota media ${item.voteAverage.toFixed(1)}, ideal para salir de lo obvio.`;
  }

  if (prefs.energy === 'unwind') {
    return `Opción ágil de ${genreText} en ${platformName} (${item.runtimeLabel}) para desconectar sin perder calidad.`;
  }

  if (prefs.energy === 'dense') {
    return `Propuesta con peso narrativo (${genreText}) disponible en ${platformName}, bien valorada (${item.voteAverage.toFixed(1)}).`;
  }

  return `Buen encaje de ${genreText} en ${platformName} (${item.runtimeLabel}) con sólido pulso narrativo.`;
}

export function rankLocally(
  candidates: CatalogItem[],
  profile: TasteProfile,
  prefs: SelectionPreferences,
): Recommendation[] {
  const scored = [...candidates]
    .map((item) => ({ item, score: scoreCandidateLocally(item, profile, prefs) }))
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return [];

  const chosen: CatalogItem[] = [];
  const usedIds = new Set<string>();

  // 1. Primary: el mejor puntuado
  chosen.push(scored[0].item);
  usedIds.add(scored[0].item.id);

  // 2. Alternative: priorizar Filmin o plataforma distinta al primero si existe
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

  // 3. Wildcard: priorizar formato distinto (serie vs película) o siguiente mejor
  const firstType = chosen[0].mediaType;
  const wildCandidate =
    scored.find((entry) => !usedIds.has(entry.item.id) && entry.item.mediaType !== firstType) ??
    scored.find((entry) => !usedIds.has(entry.item.id));

  if (wildCandidate) {
    chosen.push(wildCandidate.item);
    usedIds.add(wildCandidate.item.id);
  }

  const slots: RecommendationSlot[] = ['primary', 'alternative', 'wildcard'];

  return chosen.map((item, idx) => {
    const slot = slots[idx];
    return {
      item,
      slot,
      slotLabel:
        slot === 'wildcard' && prefs.mode === 'resume'
          ? 'Para retomar hoy'
          : SLOT_LABELS[slot],
      reason: buildLocalReason(item, slot, prefs),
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
  onModelResolved?: (resolvedModel: string) => void,
): Promise<RecommendationResult> {
  const excludedIds = new Set<string>([
    ...library.watchedIds,
    ...library.dismissed.map((d) => d.id),
  ]);

  const activePlatforms = new Set(profile.plataformas);
  const excludedGenres = new Set(inferExcludedGenreIds(profile.lineasRojas));

  // Modo «Retomar a medias»: usa primero la lista en curso del usuario
  if (prefs.mode === 'resume') {
    const watchingItems = library.watching
      .filter((w) => activePlatforms.has(w.platform) && !excludedIds.has(w.id))
      .map(watchItemToCatalogItem);

    if (watchingItems.length > 0) {
      const localPicks = rankLocally(watchingItems, profile, prefs);
      return {
        recommendations: localPicks,
        source: 'watchlist',
        engine: 'local',
        candidateCount: watchingItems.length,
        notice:
          watchingItems.length < 3
            ? 'Mostrando tus títulos en curso. Puedes añadir más en la pestaña «En curso».'
            : undefined,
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
      );
      source = 'tmdb';
      if (candidates.length === 0) {
        notice =
          'TMDB no devolvió títulos nuevos con estos filtros exactos; prueba a ampliar la duración o revisar tus descartes.';
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Error consultando TMDB.';
      throw new Error(msg);
    }
  } else {
    candidates = DEMO_CATALOG.filter((item) => {
      if (excludedIds.has(item.id)) return false;
      if (!item.platforms.some((p) => activePlatforms.has(p))) return false;
      if (item.genreIds.some((gid) => excludedGenres.has(gid))) return false;
      return true;
    });
    source = 'demo';
    notice =
      'Modo demostración: añade tu token gratuito de TMDB en Ajustes para consultar el catálogo real de España.';
  }

  // Filtrado suave por duración (si vacía el pool, mantenemos todos y lo penalizamos en el ranking)
  const timeFiltered = candidates.filter((item) => matchesTimeBudget(item, prefs.timeBudget));
  const poolForRanking = timeFiltered.length >= 3 ? timeFiltered : candidates;

  // Preselección determinista de los mejores candidatos
  const preRanked = [...poolForRanking]
    .sort((a, b) => scoreCandidateLocally(b, profile, prefs) - scoreCandidateLocally(a, profile, prefs))
    .slice(0, 15);

  if (preRanked.length === 0) {
    return {
      recommendations: [],
      source,
      engine: 'local',
      candidateCount: 0,
      notice:
        notice ??
        'No quedan candidatos con los filtros y plataformas activas. Prueba a cambiar los filtros o restaurar descartes.',
    };
  }

  if (settings.geminiApiKey.trim()) {
    try {
      const geminiPicks = await rankWithGemini(
        settings.geminiApiKey,
        settings.geminiModel,
        profile,
        preRanked,
        prefs,
        fetchImpl,
        onModelResolved,
      );
      return {
        recommendations: geminiPicks,
        source,
        engine: 'gemini',
        candidateCount: poolForRanking.length,
        notice,
      };
    } catch (error) {
      const fallbackMsg =
        error instanceof Error ? error.message : 'Gemini no respondió correctamente.';
      return {
        recommendations: rankLocally(preRanked, profile, prefs),
        source,
        engine: 'local',
        candidateCount: poolForRanking.length,
        notice: `${fallbackMsg} Se ha usado la selección local sobre el catálogo verificado.`,
      };
    }
  }

  return {
    recommendations: rankLocally(preRanked, profile, prefs),
    source,
    engine: 'local',
    candidateCount: poolForRanking.length,
    notice,
  };
}
