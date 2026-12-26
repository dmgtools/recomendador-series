import { Download, RotateCcw, Save, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { DEFAULT_PROFILE, normalizeProfile } from '../data/defaultProfile';
import { PLATFORM_LIST } from '../data/platforms';
import type { PlatformId, TasteProfile } from '../types';

interface ProfileViewProps {
  profile: TasteProfile;
  onSaveProfile: (next: TasteProfile) => void;
}

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function ProfileView({ profile, onSaveProfile }: ProfileViewProps) {
  const [plataformas, setPlataformas] = useState<PlatformId[]>(profile.plataformas);
  const [generos, setGeneros] = useState(profile.generosPreferidos.join('\n'));
  const [peliculas, setPeliculas] = useState(profile.peliculasReferencia.join('\n'));
  const [series, setSeries] = useState(profile.seriesReferencia.join('\n'));
  const [queValoro, setQueValoro] = useState(profile.queValoro);
  const [lineasRojas, setLineasRojas] = useState(profile.lineasRojas.join('\n'));
  const [excluirAlquiler, setExcluirAlquiler] = useState(profile.excluirAlquilerCompra);
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function togglePlatform(id: PlatformId) {
    setPlataformas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleSave(event: React.FormEvent) {
    event.preventDefault();
    const next = normalizeProfile({
      ...profile,
      plataformas: plataformas.length > 0 ? plataformas : profile.plataformas,
      generosPreferidos: linesToArray(generos),
      peliculasReferencia: linesToArray(peliculas),
      seriesReferencia: linesToArray(series),
      queValoro,
      lineasRojas: linesToArray(lineasRojas),
      excluirAlquilerCompra: excluirAlquiler,
    });
    onSaveProfile(next);
    setFeedback('Perfil guardado en este navegador.');
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'perfil_gustos.json';
    link.click();
    URL.revokeObjectURL(url);
    setFeedback('Perfil exportado como perfil_gustos.json.');
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const normalized = normalizeProfile(parsed);
        setPlataformas(normalized.plataformas);
        setGeneros(normalized.generosPreferidos.join('\n'));
        setPeliculas(normalized.peliculasReferencia.join('\n'));
        setSeries(normalized.seriesReferencia.join('\n'));
        setQueValoro(normalized.queValoro);
        setLineasRojas(normalized.lineasRojas.join('\n'));
        setExcluirAlquiler(normalized.excluirAlquilerCompra);
        onSaveProfile(normalized);
        setFeedback('Perfil importado y aplicado solo en este navegador.');
      } catch {
        setFeedback('El archivo seleccionado no es un JSON de perfil válido.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  function handleReset() {
    const base = { ...DEFAULT_PROFILE };
    setPlataformas(base.plataformas);
    setGeneros(base.generosPreferidos.join('\n'));
    setPeliculas(base.peliculasReferencia.join('\n'));
    setSeries(base.seriesReferencia.join('\n'));
    setQueValoro(base.queValoro);
    setLineasRojas(base.lineasRojas.join('\n'));
    setExcluirAlquiler(base.excluirAlquilerCompra);
    onSaveProfile(base);
    setFeedback('Perfil restablecido a la plantilla genérica.');
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold">
            Mi perfil de gustos
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            Solo se guarda en tu navegador. Puedes importar tu archivo JSON privado o editarlo aquí.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="sr-only"
            aria-label="Importar archivo JSON de perfil"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] px-3 py-2 text-xs font-medium cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Importar JSON
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] px-3 py-2 text-xs font-medium cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Exportar JSON
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[var(--teal)]/40 bg-[var(--teal-bg)] px-4 py-2.5 text-sm text-[var(--text)]"
        >
          {feedback}
        </div>
      )}

      <fieldset className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
        <legend className="text-base font-semibold px-1">
          Plataformas activas (catálogo de España)
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PLATFORM_LIST.map((platform) => {
            const checked = plataformas.includes(platform.id);
            return (
              <label
                key={platform.id}
                className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                  checked
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                    : 'border-[var(--border)] bg-[var(--bg)]/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => togglePlatform(platform.id)}
                  className="mt-1 h-4 w-4 accent-[var(--accent)]"
                />
                <span className="text-sm">
                  <span className="font-medium block text-[var(--text)]">{platform.name}</span>
                  {platform.note && (
                    <span className="text-xs text-[var(--muted)] block mt-0.5">
                      {platform.note}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>

        <label className="flex items-center gap-2.5 pt-2 text-sm text-[var(--text)] cursor-pointer">
          <input
            type="checkbox"
            checked={excluirAlquiler}
            onChange={(e) => setExcluirAlquiler(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          Excluir títulos de alquiler o compra adicional (solo tarifa plana incluida)
        </label>
      </fieldset>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="profile-genres" className="block text-sm font-semibold">
            Géneros preferidos (uno por línea)
          </label>
          <textarea
            id="profile-genres"
            rows={4}
            value={generos}
            onChange={(e) => setGeneros(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="profile-movies" className="block text-sm font-semibold">
              Películas de referencia (una por línea)
            </label>
            <textarea
              id="profile-movies"
              rows={5}
              value={peliculas}
              onChange={(e) => setPeliculas(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-series" className="block text-sm font-semibold">
              Series de referencia (una por línea)
            </label>
            <textarea
              id="profile-series"
              rows={5}
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-values" className="block text-sm font-semibold">
            Qué valoras en una obra
          </label>
          <textarea
            id="profile-values"
            rows={2}
            value={queValoro}
            onChange={(e) => setQueValoro(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-redlines" className="block text-sm font-semibold">
            Líneas rojas a evitar siempre (una por línea)
          </label>
          <textarea
            id="profile-redlines"
            rows={4}
            value={lineasRojas}
            onChange={(e) => setLineasRojas(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--danger)] px-3.5 py-2 text-sm text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Restablecer plantilla
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-5 py-2.5 text-sm font-semibold cursor-pointer"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Guardar perfil
        </button>
      </div>
    </form>
  );
}
