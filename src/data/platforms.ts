import type { Language, PlatformId, PlatformMeta } from '../types';

export const PLATFORMS: Record<PlatformId, PlatformMeta> = {
  netflix: {
    id: 'netflix',
    name: 'Netflix',
    shortName: 'Netflix',
    tmdbProviderId: 8,
    badgeColor: '#C93A3A',
  },
  prime: {
    id: 'prime',
    name: 'Amazon Prime Video',
    shortName: 'Prime Video',
    tmdbProviderId: 119,
    badgeColor: '#2B7BB9',
  },
  filmin: {
    id: 'filmin',
    name: 'Filmin',
    shortName: 'Filmin',
    tmdbProviderId: 63,
    badgeColor: '#1E8A7A',
  },
  skyshowtime: {
    id: 'skyshowtime',
    name: 'SkyShowtime',
    shortName: 'SkyShowtime',
    tmdbProviderId: 1773,
    badgeColor: '#6D54B5',
  },
  max: {
    id: 'max',
    name: 'HBO Max',
    shortName: 'HBO Max',
    tmdbProviderId: 1899,
    badgeColor: '#3B63C4',
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    shortName: 'YouTube',
    tmdbProviderId: null,
    badgeColor: '#B8443A',
    note: 'YouTube no figura como tarifa plana estándar en TMDB; útil para tu lista manual «En curso».',
    noteEn: 'YouTube is not listed as a standard flatrate catalog on TMDB; useful for your manual “Watching” list.',
  },
};

export const PLATFORM_LIST: PlatformMeta[] = Object.values(PLATFORMS);

/**
 * Construye la URL oficial de búsqueda en la plataforma de streaming seleccionada
 * para abrir el título directamente en una pestaña nueva (o en la app móvil asociada).
 */
export function buildPlatformWatchUrl(platformId: PlatformId, title: string): string {
  const query = encodeURIComponent(title.trim());
  switch (platformId) {
    case 'netflix':
      return `https://www.netflix.com/search?q=${query}`;
    case 'prime':
      return `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${query}`;
    case 'filmin':
      return `https://www.filmin.es/buscar?q=${query}`;
    case 'skyshowtime':
      return `https://www.skyshowtime.com/es/search?q=${query}`;
    case 'max':
      return `https://play.max.com/search?q=${query}`;
    case 'youtube':
      return `https://www.youtube.com/results?search_query=${query}`;
  }
}

export const TMDB_PROVIDER_TO_PLATFORM: Record<number, PlatformId> = {
  8: 'netflix',
  119: 'prime',
  63: 'filmin',
  1773: 'skyshowtime',
  1899: 'max',
  384: 'max', // Antiguo ID de HBO Max en TMDB por compatibilidad
};

export const TMDB_GENRES: Record<number, string> = {
  12: 'Aventura',
  14: 'Fantasía',
  16: 'Animación',
  18: 'Drama',
  27: 'Terror',
  28: 'Acción',
  35: 'Comedia',
  36: 'Historia',
  37: 'Western',
  53: 'Suspense',
  80: 'Crimen',
  99: 'Documental',
  878: 'Ciencia ficción',
  9648: 'Misterio',
  10749: 'Romance',
  10751: 'Familia',
  10752: 'Bélica',
  10759: 'Acción y aventura',
  10762: 'Infantil',
  10763: 'Noticias',
  10764: 'Reality',
  10765: 'Ciencia ficción y fantasía',
  10766: 'Telenovela',
  10767: 'Talk show',
  10768: 'Política y guerra',
};

export const TMDB_GENRES_EN: Record<number, string> = {
  12: 'Adventure',
  14: 'Fantasy',
  16: 'Animation',
  18: 'Drama',
  27: 'Horror',
  28: 'Action',
  35: 'Comedy',
  36: 'History',
  37: 'Western',
  53: 'Thriller',
  80: 'Crime',
  99: 'Documentary',
  878: 'Sci-Fi',
  9648: 'Mystery',
  10749: 'Romance',
  10751: 'Family',
  10752: 'War',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
};

export function getTmdbGenreName(id: number, lang: Language = 'es'): string | undefined {
  return lang === 'en' ? TMDB_GENRES_EN[id] : TMDB_GENRES[id];
}

export function inferExcludedGenreIds(redLines: string[]): number[] {
  const joined = redLines.join(' ').toLowerCase();
  const excluded = new Set<number>();

  if (joined.includes('román') || joined.includes('roman') || joined.includes('pareja')) {
    excluded.add(10749); // Romance
    excluded.add(10766); // Soap / Telenovela
  }
  if (
    joined.includes('familiar') ||
    joined.includes('family') ||
    joined.includes('infantil') ||
    joined.includes('kids') ||
    joined.includes('juvenil') ||
    joined.includes('teen')
  ) {
    excluded.add(10751); // Family
    excluded.add(10762); // Kids
  }
  if (joined.includes('reality') || joined.includes('telerrealidad')) {
    excluded.add(10764); // Reality
    excluded.add(10767); // Talk show
  }

  return Array.from(excluded);
}

export function inferPreferredGenreIds(genres: string[]): { movie: number[]; tv: number[] } {
  const joined = genres.join(' ').toLowerCase();
  const movie = new Set<number>();
  const tv = new Set<number>();

  if (
    joined.includes('ciencia ficción') ||
    joined.includes('sci-fi') ||
    joined.includes('science fiction') ||
    joined.includes('distóp') ||
    joined.includes('espacial')
  ) {
    movie.add(878);
    tv.add(10765);
  }
  if (
    joined.includes('suspense') ||
    joined.includes('thriller') ||
    joined.includes('misterio') ||
    joined.includes('mystery')
  ) {
    movie.add(53);
    movie.add(9648);
    tv.add(9648);
  }
  if (
    joined.includes('crimen') ||
    joined.includes('crime') ||
    joined.includes('mafia') ||
    joined.includes('polic')
  ) {
    movie.add(80);
    tv.add(80);
  }
  if (
    joined.includes('comedia') ||
    joined.includes('comedy') ||
    joined.includes('sátira') ||
    joined.includes('humor')
  ) {
    movie.add(35);
    tv.add(35);
  }
  if (joined.includes('drama')) {
    movie.add(18);
    tv.add(18);
  }
  if (joined.includes('documental') || joined.includes('documentary')) {
    movie.add(99);
    tv.add(99);
  }
  if (
    joined.includes('historia') ||
    joined.includes('history') ||
    joined.includes('bélic') ||
    joined.includes('war')
  ) {
    movie.add(36);
    movie.add(10752);
    tv.add(10768);
  }

  return { movie: Array.from(movie), tv: Array.from(tv) };
}
