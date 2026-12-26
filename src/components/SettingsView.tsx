import { CheckCircle2, KeyRound, ShieldCheck, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PRESET_GEMINI_MODELS,
  listAvailableGeminiModels,
  pickBestAvailableModel,
  type GeminiModelOption,
} from '../services/gemini';
import { verifyTmdbToken } from '../services/tmdb';
import type { ApiSettings } from '../types';

interface SettingsViewProps {
  settings: ApiSettings;
  onSaveSettings: (next: ApiSettings) => void;
  onClearKeys: () => void;
}

export function SettingsView({
  settings,
  onSaveSettings,
  onClearKeys,
}: SettingsViewProps) {
  const [tmdbToken, setTmdbToken] = useState(settings.tmdbToken);
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey);
  const [geminiModel, setGeminiModel] = useState(settings.geminiModel);
  const [discoveredModels, setDiscoveredModels] = useState<GeminiModelOption[] | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [testingTmdb, setTestingTmdb] = useState(false);
  const [testingGemini, setTestingGemini] = useState(false);

  const modelOptions = useMemo(() => {
    const base = discoveredModels && discoveredModels.length > 0 ? discoveredModels : PRESET_GEMINI_MODELS;
    if (base.some((m) => m.id === geminiModel)) return base;
    return [{ id: geminiModel, label: `${geminiModel} (actual)` }, ...base];
  }, [discoveredModels, geminiModel]);

  function handleSave(event: React.FormEvent) {
    event.preventDefault();
    onSaveSettings({
      tmdbToken: tmdbToken.trim(),
      geminiApiKey: geminiApiKey.trim(),
      geminiModel,
    });
    setStatusMessage('Claves guardadas en localStorage de este navegador.');
  }

  async function handleTestTmdb() {
    if (!tmdbToken.trim()) {
      setStatusMessage('Introduce primero un Read Access Token o una API Key de TMDB.');
      return;
    }
    setTestingTmdb(true);
    setStatusMessage(null);
    try {
      const ok = await verifyTmdbToken(tmdbToken);
      setStatusMessage(
        ok
          ? 'Conexión con TMDB verificada correctamente.'
          : 'TMDB rechazó las credenciales. Comprueba el token.',
      );
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'No se pudo conectar con TMDB.');
    } finally {
      setTestingTmdb(false);
    }
  }

  async function handleTestGemini() {
    if (!geminiApiKey.trim()) {
      setStatusMessage('Introduce primero una Gemini API Key.');
      return;
    }
    setTestingGemini(true);
    setStatusMessage(null);
    try {
      const models = await listAvailableGeminiModels(geminiApiKey);
      if (models.length === 0) {
        setStatusMessage(
          'La clave de Gemini respondió, pero no se encontraron modelos compatibles con generateContent.',
        );
        return;
      }
      setDiscoveredModels(models);
      const currentSupported = models.some((m) => m.id === geminiModel);
      const nextModel = currentSupported
        ? geminiModel
        : (pickBestAvailableModel(models) ?? models[0].id);
      if (!currentSupported) {
        setGeminiModel(nextModel);
      }
      setStatusMessage(
        `Conexión con Gemini verificada (${models.length} modelos disponibles). Modelo seleccionado: ${nextModel}. Pulsa «Guardar ajustes» para aplicar.`,
      );
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : 'No se pudo conectar con Gemini API.',
      );
    } finally {
      setTestingGemini(false);
    }
  }

  function handleClear() {
    setTmdbToken('');
    setGeminiApiKey('');
    setDiscoveredModels(null);
    onClearKeys();
    setStatusMessage('Claves eliminadas de este navegador.');
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold">Ajustes y claves API</h1>
        <p className="text-sm text-[var(--muted)] mt-1">
          Esta aplicación es 100 % estática. Tus claves se guardan únicamente en el navegador
          (<code>localStorage</code>) y solo viajan directamente a TMDB o Google Gemini cuando buscas
          recomendaciones.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-bg)] p-4 flex items-start gap-3 text-sm">
        <ShieldCheck className="h-5 w-5 text-[var(--teal)] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[var(--text)]">
            Diseño seguro frente a alucinaciones e inyección de prompts
          </p>
          <p className="text-[var(--muted)]">
            Primero se consulta el catálogo real de España en TMDB y se filtran tus plataformas y
            descartes. Gemini recibe solo esa lista cerrada de candidatos delimitada como datos y su
            salida se valida por lista blanca antes de mostrarse. Las claves nunca entran en el
            prompt.
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)]"
        >
          {statusMessage}
        </div>
      )}

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="tmdb-token" className="text-sm font-semibold">
              TMDB (Read Access Token o API Key)
            </label>
            <a
              href="https://www.themoviedb.org/settings/api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline"
            >
              Obtener clave gratuita en TMDB
            </a>
          </div>
          <input
            id="tmdb-token"
            type="password"
            autoComplete="off"
            value={tmdbToken}
            onChange={(e) => setTmdbToken(e.target.value)}
            placeholder="Pega aquí tu API Read Access Token (v4) o API Key (v3)"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[var(--muted)]">
              Imprescindible para consultar disponibilidad real en España (región ES). Sin clave se
              usa el catálogo de demostración.
            </p>
            <button
              type="button"
              onClick={handleTestTmdb}
              disabled={testingTmdb || !tmdbToken.trim()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {testingTmdb ? 'Probando…' : 'Probar conexión'}
            </button>
          </div>
        </div>

        <hr className="border-[var(--border)]" />

        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="gemini-key" className="text-sm font-semibold">
              Gemini API Key (opcional)
            </label>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline"
            >
              Crear clave en Google AI Studio
            </a>
          </div>
          <input
            id="gemini-key"
            type="password"
            autoComplete="off"
            value={geminiApiKey}
            onChange={(e) => setGeminiApiKey(e.target.value)}
            placeholder="AIza..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[var(--muted)]">
              Si la dejas vacía, la app elige y explica las 3 mejores opciones con el motor local
              determinista sin coste ni peticiones a Google.
            </p>
            <button
              type="button"
              onClick={handleTestGemini}
              disabled={testingGemini || !geminiApiKey.trim()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {testingGemini ? 'Probando…' : 'Probar conexión'}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="gemini-model" className="block text-sm font-semibold">
            Modelo de Gemini para afinar la selección
          </label>
          <select
            id="gemini-model"
            value={geminiModel}
            onChange={(e) => setGeminiModel(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          >
            {modelOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-[var(--muted)]">
            {discoveredModels
              ? `Mostrando ${discoveredModels.length} modelos compatibles habilitados para tu clave.`
              : 'Si el modelo seleccionado cambia en Google AI Studio, la app detectará automáticamente uno compatible de tu cuenta.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--danger)] px-3.5 py-2 text-sm text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Borrar claves
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-5 py-2.5 text-sm font-semibold cursor-pointer"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          Guardar ajustes
        </button>
      </div>
    </form>
  );
}
