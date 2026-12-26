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

const ALLOWED_GEMINI_MODELS = new Set([
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
]);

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

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message?: string };
}

export function resolveSafeModelName(model: string): string {
  const trimmed = model.trim();
  if (ALLOWED_GEMINI_MODELS.has(trimmed)) return trimmed;
  return 'gemini-2.5-flash';
}

export async function rankWithGemini(
  apiKey: string,
  model: string,
  profile: TasteProfile,
  candidates: CatalogItem[],
  prefs: SelectionPreferences,
  fetchImpl: typeof fetch = fetch,
): Promise<Recommendation[]> {
  const safeModel = resolveSafeModelName(model);
  const { systemInstruction, userPrompt } = buildSafeRecommendationPrompt(
    profile,
    candidates,
    prefs,
  );

  const endpoint = `${GEMINI_BASE_URL}/${encodeURIComponent(safeModel)}:generateContent`;

  const response = await fetchImpl(endpoint, {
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
        maxOutputTokens: 700,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });

  if (!response.ok) {
    if (response.status === 400 || response.status === 403) {
      throw new Error('La clave de Gemini API fue rechazada. Revísala en Ajustes.');
    }
    throw new Error(`Gemini API devolvió error HTTP ${response.status}.`);
  }

  const payload = (await response.json()) as GeminiApiResponse;
  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

  if (!rawText) {
    throw new Error('Gemini no devolvió texto utilizable.');
  }

  const validation = validateGeminiRecommendations(rawText, candidates, prefs.mode);
  if (!validation.ok) {
    throw new Error(validation.error ?? 'Salida de Gemini descartada por validación.');
  }

  return validation.recommendations;
}
