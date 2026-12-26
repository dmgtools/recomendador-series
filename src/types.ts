export type PlatformId =
  | 'netflix'
  | 'prime'
  | 'filmin'
  | 'skyshowtime'
  | 'max'
  | 'youtube';

export interface PlatformMeta {
  id: PlatformId;
  name: string;
  shortName: string;
  tmdbProviderId: number | null;
  badgeColor: string;
  note?: string;
  noteEn?: string;
}

export type TimeBudget = 'short' | 'medium' | 'any';
export type EnergyLevel = 'unwind' | 'hooked' | 'dense';
export type SelectionMode = 'new' | 'resume' | 'surprise';
export type MediaType = 'movie' | 'tv';
export type MediaFilter = 'all' | 'movie' | 'tv';
export type RecommendationSlot = 'primary' | 'alternative' | 'wildcard' | 'extra';
export type ThemePreference = 'dark' | 'light';
export type Language = 'es' | 'en';

export const RESULT_COUNT_OPTIONS = [3, 6, 10, 20] as const;
export type ResultCount = (typeof RESULT_COUNT_OPTIONS)[number];

export interface TasteProfile {
  version: number;
  region: 'ES';
  plataformas: PlatformId[];
  generosPreferidos: string[];
  peliculasReferencia: string[];
  seriesReferencia: string[];
  queValoro: string;
  lineasRojas: string[];
  excluirAlquilerCompra: boolean;
}

export interface SelectionPreferences {
  mediaFilter: MediaFilter;
  resultCount: ResultCount;
  timeBudget: TimeBudget;
  energy: EnergyLevel;
  mode: SelectionMode;
  moodNote: string;
}

export interface CatalogItem {
  id: string;
  tmdbId?: number;
  mediaType: MediaType;
  title: string;
  year: number;
  platforms: PlatformId[];
  runtimeMinutes: number;
  runtimeLabel: string;
  seasonsCount?: number;
  genres: string[];
  genreIds: number[];
  voteAverage: number;
  voteCount: number;
  overview: string;
  posterUrl?: string;
  source: 'tmdb' | 'demo' | 'watchlist';
  progressLabel?: string;
}

export interface Recommendation {
  item: CatalogItem;
  slot: RecommendationSlot;
  slotLabel: string;
  reason: string;
  engine: 'local';
}

export interface ApiSettings {
  tmdbToken: string;
}

export interface WatchItem {
  id: string;
  tmdbId?: number;
  mediaType: MediaType;
  title: string;
  year: number;
  platform: PlatformId;
  progressLabel: string;
  runtimeMinutes: number;
  overview?: string;
  posterUrl?: string;
  updatedAt: string;
}

export interface DismissedEntry {
  id: string;
  title: string;
  year: number;
  dismissedAt: string;
}

export interface WatchedEntry {
  id: string;
  title: string;
  year: number;
  mediaType: MediaType;
  watchedAt: string;
}

export interface RatingMeta {
  title: string;
  year: number;
  mediaType: MediaType;
  genreIds: number[];
}

export interface LibraryState {
  watching: WatchItem[];
  savedForLater: CatalogItem[];
  watchedIds: string[];
  watched: WatchedEntry[];
  dismissed: DismissedEntry[];
  ratings: Record<string, number>;
  ratingMeta: Record<string, RatingMeta>;
}

export interface RecommendationResult {
  recommendations: Recommendation[];
  source: 'tmdb' | 'demo' | 'watchlist';
  engine: 'local';
  notice?: string;
  candidateCount: number;
}

export interface LastSearchState {
  status: 'idle' | 'searching' | 'success' | 'empty' | 'error';
  startedAt: string;
  finishedAt?: string;
  mediaFilter: MediaFilter;
  resultCount: ResultCount;
  foundCount?: number;
  candidateCount?: number;
  source?: 'tmdb' | 'demo' | 'watchlist';
  errorMessage?: string;
}
