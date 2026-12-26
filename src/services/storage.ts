import { DEFAULT_PROFILE, normalizeProfile } from '../data/defaultProfile';
import type { ApiSettings, LibraryState, TasteProfile, ThemePreference } from '../types';
import {
  DEFAULT_GEMINI_MODEL,
  isLegacyRetiredModel,
  resolveSafeModelName,
} from './gemini';

export { DEFAULT_GEMINI_MODEL };

const KEYS = {
  profile: 'cartelera.profile.v1',
  settings: 'cartelera.settings.v1',
  library: 'cartelera.library.v1',
  theme: 'cartelera.theme.v1',
} as const;

export const DEFAULT_SETTINGS: ApiSettings = {
  tmdbToken: '',
  geminiApiKey: '',
  geminiModel: DEFAULT_GEMINI_MODEL,
};

export const DEFAULT_LIBRARY: LibraryState = {
  watching: [],
  savedForLater: [],
  watchedIds: [],
  dismissed: [],
};

function safeReadJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadProfile(): TasteProfile {
  const parsed = safeReadJson(KEYS.profile);
  return parsed ? normalizeProfile(parsed) : { ...DEFAULT_PROFILE };
}

export function saveProfile(profile: TasteProfile): boolean {
  return safeWriteJson(KEYS.profile, normalizeProfile(profile));
}

export function loadSettings(): ApiSettings {
  const parsed = safeReadJson(KEYS.settings);
  if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };
  const obj = parsed as Record<string, unknown>;
  const rawModel = typeof obj.geminiModel === 'string' ? obj.geminiModel.trim() : '';
  const migratedModel =
    !rawModel || isLegacyRetiredModel(rawModel)
      ? DEFAULT_GEMINI_MODEL
      : resolveSafeModelName(rawModel);

  return {
    tmdbToken: typeof obj.tmdbToken === 'string' ? obj.tmdbToken.trim() : '',
    geminiApiKey: typeof obj.geminiApiKey === 'string' ? obj.geminiApiKey.trim() : '',
    geminiModel: migratedModel,
  };
}

export function saveSettings(settings: ApiSettings): boolean {
  const safeModel = settings.geminiModel.trim()
    ? resolveSafeModelName(settings.geminiModel)
    : DEFAULT_GEMINI_MODEL;
  return safeWriteJson(KEYS.settings, {
    tmdbToken: settings.tmdbToken.trim(),
    geminiApiKey: settings.geminiApiKey.trim(),
    geminiModel: safeModel,
  });
}

export function clearApiKeys(): boolean {
  return saveSettings({ ...DEFAULT_SETTINGS });
}

export function loadLibrary(): LibraryState {
  const parsed = safeReadJson(KEYS.library);
  if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_LIBRARY };
  const obj = parsed as Record<string, unknown>;
  return {
    watching: Array.isArray(obj.watching) ? obj.watching : [],
    savedForLater: Array.isArray(obj.savedForLater) ? obj.savedForLater : [],
    watchedIds: Array.isArray(obj.watchedIds)
      ? obj.watchedIds.filter((id): id is string => typeof id === 'string')
      : [],
    dismissed: Array.isArray(obj.dismissed) ? obj.dismissed : [],
  };
}

export function saveLibrary(library: LibraryState): boolean {
  return safeWriteJson(KEYS.library, library);
}

export function loadTheme(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(KEYS.theme);
    if (stored === 'dark' || stored === 'light') return stored;
    if (window.matchMedia?.('(prefers-color-scheme: light)').matches) return 'light';
  } catch {
    // ignore
  }
  return 'dark';
}

export function saveTheme(theme: ThemePreference): void {
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore
  }
}
