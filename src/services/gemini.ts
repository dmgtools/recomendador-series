import type {
  CatalogItem,
  Recommendation,
  SelectionPreferences,
  TasteProfile,
} from '../types';
import {
  buildSafeRecommendationPrompt,
  validateGeminiRecommendations,
} from './promptSafety';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest';

export interface GeminiModelOption {
  id: string;
  label: string;
}

export const PRESET_GEMINI_MODELS: GeminiModelOption[] = [
  { id: 'gemini-flash-latest', label: 'gemini-flash-latest (recomendado)' },
  { id: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (rápido y económico)' },
  { id: 'gemini-3.8-flash', label: 'gemini-3.8-flash (Flash avanzado)' },
  { id: 'gemini-4-hydrogen', label: 'gemini-4-hydrogen (veloz y actual)' },
  { id: 'gemini-helium', label: 'gemini-helium (alta eficiencia)' },
  { id: 'gemini-4-neon', label: 'gemini-4-neon (criterio más fino)' },
];

const LEGACY_RETIRED_MODELS = new Set([
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
]);

const PREFERRED_MODEL_ORDER = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.8-flash',
  'gemini-4-hydrogen',
  'gemini-helium',
  'gemini-flash-latest',
  'gemini-4-neon',
  'gemini-2.5-flash',
  'gemini-4-carbon',
];

const SAFE_GEMINI_MODEL_RE = /^gemini-[a-z0-9][a-z0-9._-]{1,63}$/;

const EXCLUDED_MODEL_KEYWORDS = [
  'embedding',
  'imagen',
  'veo',
  'tts',
  'audio',
  'live',
  'robotics',
  'aqa',
  'image',
  'computer-use',
  'learnlm',
  'bisoci',
  'deep-research',
];

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    recommendations: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          candidateId: { type: 'STRING' },
          slot: {
            type: 'STRING',
            enum: ['primary', 'alternative', 'wildcard'],
          },
          reason: { type: 'STRING' },
        },
        required: ['candidateId', 'slot', 'reason'],
      },
    },
  },
  required: ['recommendations'],
};

interface GeminiApiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiApiPart[];
    };
  }>;
  error?: { message?: string };
}

interface GeminiModelsListResponse {
  models?: Array<{
    name?: string;
    displayName?: string;
    supportedGenerationMethods?: string[];
  }>;
  error?: { message?: string };
}

export function isLegacyRetiredModel(model: string): boolean {
  return LEGACY_RETIRED_MODELS.has(model.trim().toLowerCase());
}

export function isSafeGeminiModelId(model: string): boolean {
  const normalized = model.trim().toLowerCase();
  if (!SAFE_GEMINI_MODEL_RE.test(normalized)) return false;
  return !EXCLUDED_MODEL_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

export function resolveSafeModelName(model: string): string {
  const trimmed = model.trim().toLowerCase();
  if (isSafeGeminiModelId(trimmed)) return trimmed;
  return DEFAULT_GEMINI_MODEL;
}

function modelPriorityScore(modelId: string): number {
  const exactIndex = PREFERRED_MODEL_ORDER.indexOf(modelId);
  if (exactIndex !== -1) return exactIndex;
  if (modelId.includes('flash-lite') && !modelId.includes('exp') && !modelId.includes('preview')) {
    return 50;
  }
  if (modelId.includes('flash-lite')) return 60;
  if (
    modelId.includes('flash') &&
    !modelId.includes('exp') &&
    !modelId.includes('preview') &&
    !modelId.includes('latest')
  ) {
    return 70;
  }
  if (modelId.includes('hydrogen') || modelId.includes('helium')) return 85;
  if (modelId.includes('flash')) return 100;
  if (modelId.includes('neon') || modelId.includes('pro')) return 120;
  return 200;
}

export function rankFallbackModels(
  models: GeminiModelOption[],
  excludeModel?: string,
): string[] {
  const excluded = excludeModel?.trim().toLowerCase();
  const eligible = models.filter((m) => m.id !== excluded && isSafeGeminiModelId(m.id));
  return [...eligible]
    .sort((a, b) => {
      const scoreDiff = modelPriorityScore(a.id) - modelPriorityScore(b.id);
      if (scoreDiff !== 0) return scoreDiff;
      return a.id.localeCompare(b.id);
    })
    .map((m) => m.id);
}

export function pickBestAvailableModel(
  models: GeminiModelOption[],
  excludeModel?: string,
): string | null {
  return rankFallbackModels(models, excludeModel)[0] ?? null;
}

export async function listAvailableGeminiModels(
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GeminiModelOption[]> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('Introduce primero una Gemini API Key.');
  }

  const response = await fetchImpl(`${GEMINI_BASE_URL}?pageSize=100`, {
    method: 'GET',
    headers: {
      'x-goog-api-key': trimmedKey,
    },
  });

  if (!response.ok) {
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error('La clave de Gemini API fue rechazada. Revísala en Ajustes.');
    }
    if (response.status === 429) {
      throw new Error('Has alcanzado el límite temporal de peticiones de Gemini API (HTTP 429).');
    }
    throw new Error(`Gemini API devolvió error HTTP ${response.status} al consultar los modelos.`);
  }

  const payload = (await response.json()) as GeminiModelsListResponse;
  const seen = new Set<string>();
  const models: GeminiModelOption[] = [];

  for (const entry of payload.models ?? []) {
    if (!entry.name) continue;
    const methods = entry.supportedGenerationMethods ?? [];
    if (!methods.includes('generateContent')) continue;

    const id = entry.name.replace(/^models\//, '').trim().toLowerCase();
    if (!isSafeGeminiModelId(id) || seen.has(id)) continue;

    seen.add(id);
    const displayName = entry.displayName?.trim();
    models.push({
      id,
      label: displayName && displayName.toLowerCase() !== id ? `${id} (${displayName})` : id,
    });
  }

  models.sort((a, b) => {
    const scoreDiff = modelPriorityScore(a.id) - modelPriorityScore(b.id);
    if (scoreDiff !== 0) return scoreDiff;
    return a.id.localeCompare(b.id);
  });

  return models;
}

function extractResponseText(payload: GeminiApiResponse): string {
  const parts = payload.candidates?.[0]?.content?.parts ?? [];
  const answerParts = parts
    .filter((part) => !part.thought && typeof part.text === 'string')
    .map((part) => part.text ?? '');

  if (answerParts.length > 0) {
    return answerParts.join('\n').trim();
  }

  return parts.find((part) => typeof part.text === 'string')?.text?.trim() ?? '';
}

async function callGenerateContent(
  apiKey: string,
  safeModel: string,
  systemInstruction: string,
  userPrompt: string,
  fetchImpl: typeof fetch,
): Promise<Response> {
  const endpoint = `${GEMINI_BASE_URL}/${encodeURIComponent(safeModel)}:generateContent`;

  return fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey.trim(),
    },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });
}

export async function rankWithGemini(
  apiKey: string,
  model: string,
  profile: TasteProfile,
  candidates: CatalogItem[],
  prefs: SelectionPreferences,
  fetchImpl: typeof fetch = fetch,
  onModelResolved?: (resolvedModel: string) => void,
): Promise<Recommendation[]> {
  let activeModel = resolveSafeModelName(model);
  if (isLegacyRetiredModel(activeModel)) {
    activeModel = DEFAULT_GEMINI_MODEL;
  }

  const { systemInstruction, userPrompt } = buildSafeRecommendationPrompt(
    profile,
    candidates,
    prefs,
  );

  let response = await callGenerateContent(
    apiKey,
    activeModel,
    systemInstruction,
    userPrompt,
    fetchImpl,
  );

  // Si el modelo devuelve 404 (retirado/no habilitado), 503 (saturado) o 429 (cuota agotada en ese modelo),
  // descubrimos modelos activos de la clave y probamos hasta 3 alternativas antes de caer al motor local.
  const initialStatus = response.status;
  if (initialStatus === 404 || initialStatus === 503 || initialStatus === 429) {
    try {
      const available = await listAvailableGeminiModels(apiKey, fetchImpl);
      const fallbackCandidates = rankFallbackModels(available, activeModel).slice(0, 3);

      for (const fallbackModel of fallbackCandidates) {
        activeModel = fallbackModel;
        response = await callGenerateContent(
          apiKey,
          activeModel,
          systemInstruction,
          userPrompt,
          fetchImpl,
        );

        if (response.ok) {
          // Persistimos el nuevo modelo si el original no existía (404) o era legacy
          if (initialStatus === 404 || isLegacyRetiredModel(model)) {
            onModelResolved?.(activeModel);
          }
          break;
        }

        // Si el error es de clave inválida, detenemos los reintentos inmediatamente
        if (response.status === 400 || response.status === 401 || response.status === 403) {
          break;
        }
      }
    } catch {
      // Mantenemos el manejo del error original si falla el descubrimiento
    }
  } else if (response.ok && activeModel !== model.trim().toLowerCase()) {
    onModelResolved?.(activeModel);
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error('La clave de Gemini API fue rechazada. Revísala en Ajustes.');
    }
    if (response.status === 404) {
      throw new Error(
        'El modelo de Gemini configurado no está disponible para tu clave (HTTP 404). Abre Ajustes y pulsa «Probar conexión» para cargar tus modelos activos.',
      );
    }
    if (response.status === 429) {
      throw new Error('Has alcanzado el límite temporal de peticiones de Gemini API (HTTP 429).');
    }
    if (response.status === 503) {
      throw new Error(
        'Los servidores de Gemini están temporalmente saturados (HTTP 503). Prueba de nuevo en unos segundos o elige otro modelo en Ajustes.',
      );
    }
    throw new Error(`Gemini API devolvió error HTTP ${response.status}.`);
  }

  const payload = (await response.json()) as GeminiApiResponse;
  const rawText = extractResponseText(payload);

  if (!rawText) {
    throw new Error('Gemini no devolvió texto utilizable.');
  }

  const validation = validateGeminiRecommendations(rawText, candidates, prefs.mode);
  if (!validation.ok) {
    throw new Error(validation.error ?? 'Salida de Gemini descartada por validación.');
  }

  return validation.recommendations;
}
