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
}

export type TimeBudget = 'short' | 'medium' | 'any';
export type EnergyLevel = 'unwind' | 'hooked' | 'dense';
export type SelectionMode = 'new' | 'resume' | 'surprise';
export type MediaType = 'movie' | 'tv';
export type RecommendationSlot = 'primary' | 'alternative' | 'wildcard';
export type ThemePreference = 'dark' | 'light';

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
  engine: 'gemini' | 'local';
}

export interface ApiSettings {
  tmdbToken: string;
  geminiApiKey: string;
  geminiModel: string;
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

export interface LibraryState {
  watching: WatchItem[];
  savedForLater: CatalogItem[];
  watchedIds: string[];
  dismissed: DismissedEntry[];
}

export interface RecommendationResult {
  recommendations: Recommendation[];
  source: 'tmdb' | 'demo' | 'watchlist';
  engine: 'gemini' | 'local';
  notice?: string;
  candidateCount: number;
}
