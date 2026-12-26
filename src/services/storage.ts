import { DEFAULT_PROFILE, normalizeProfile } from '../data/defaultProfile';
import type {
  ApiSettings,
  Language,
  LibraryState,
  TasteProfile,
  ThemePreference,
} from '../types';

const KEYS = {
  profile: 'cartelera.profile.v1',
  settings: 'cartelera.settings.v1',
  library: 'cartelera.library.v1',
  theme: 'cartelera.theme.v1',
  language: 'cartelera.lang.v1',
  autoReload: 'cartelera.autoReload.v1',
} as const;

export const DEFAULT_SETTINGS: ApiSettings = {
  tmdbToken: '',
};

export const DEFAULT_LIBRARY: LibraryState = {
  watching: [],
  savedForLater: [],
  watchedIds: [],
  watched: [],
  dismissed: [],
  ratings: {},
  ratingMeta: {},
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
  const cleaned: ApiSettings = {
    tmdbToken: typeof obj.tmdbToken === 'string' ? obj.tmdbToken.trim() : '',
  };

  // Elimina de localStorage cualquier campo obsoleto que pudiera haber quedado guardado
  if (Object.keys(obj).some((key) => key !== 'tmdbToken')) {
    safeWriteJson(KEYS.settings, cleaned);
  }

  return cleaned;
}

export function saveSettings(settings: ApiSettings): boolean {
  return safeWriteJson(KEYS.settings, {
    tmdbToken: settings.tmdbToken.trim(),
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
    watched: Array.isArray(obj.watched) ? obj.watched : [],
    dismissed: Array.isArray(obj.dismissed) ? obj.dismissed : [],
    ratings:
      obj.ratings && typeof obj.ratings === 'object' && !Array.isArray(obj.ratings)
        ? Object.fromEntries(
            Object.entries(obj.ratings as Record<string, unknown>).filter(
              ([, val]) => typeof val === 'number' && val >= 0 && val <= 5,
            ) as Array<[string, number]>,
          )
        : {},
    ratingMeta:
      obj.ratingMeta && typeof obj.ratingMeta === 'object' && !Array.isArray(obj.ratingMeta)
        ? (obj.ratingMeta as LibraryState['ratingMeta'])
        : {},
  };
}

export function saveLibrary(library: LibraryState): boolean {
  return safeWriteJson(KEYS.library, library);
}

/**
 * El modo oscuro es siempre el tema por defecto salvo que el usuario elija modo claro.
 */
export function loadTheme(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(KEYS.theme);
    if (stored === 'dark' || stored === 'light') return stored;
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

/**
 * El español es siempre el idioma por defecto salvo que el usuario seleccione inglés.
 */
export function loadLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(KEYS.language);
    if (stored === 'es' || stored === 'en') return stored;
  } catch {
    // ignore
  }
  return 'es';
}

export function saveLanguage(lang: Language): void {
  try {
    window.localStorage.setItem(KEYS.language, lang);
  } catch {
    // ignore
  }
}

/**
 * La recarga automática al cambiar filtros está activada por defecto.
 */
export function loadAutoReload(): boolean {
  try {
    const stored = window.localStorage.getItem(KEYS.autoReload);
    if (stored === 'false') return false;
    if (stored === 'true') return true;
  } catch {
    // ignore
  }
  return true;
}

export function saveAutoReload(enabled: boolean): void {
  try {
    window.localStorage.setItem(KEYS.autoReload, enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
}
