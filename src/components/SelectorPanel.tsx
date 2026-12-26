import { RefreshCw, Sparkles } from 'lucide-react';
import type {
  EnergyLevel,
  SelectionMode,
  SelectionPreferences,
  TimeBudget,
} from '../types';

interface SelectorPanelProps {
  prefs: SelectionPreferences;
  loading: boolean;
  hasResults: boolean;
  onChange: (next: SelectionPreferences) => void;
  onSubmit: () => void;
}

const TIME_OPTIONS: Array<{ value: TimeBudget; label: string; hint: string }> = [
  { value: 'short', label: 'Menos de 45 min', hint: 'Un episodio' },
  { value: 'medium', label: '90 a 120 min', hint: 'Película o 2 ep.' },
  { value: 'any', label: 'Sin límite', hint: 'Cualquier duración' },
];

const ENERGY_OPTIONS: Array<{ value: EnergyLevel; label: string; hint: string }> = [
  { value: 'unwind', label: 'Desconectar', hint: 'Ágil o comedia inteligente' },
  { value: 'hooked', label: 'Engancharme', hint: 'Tensión, thriller o crimen' },
  { value: 'dense', label: 'Cine denso', hint: 'Atmósfera, autoría o Filmin' },
];

const MODE_OPTIONS: Array<{ value: SelectionMode; label: string; hint: string }> = [
  { value: 'new', label: 'Algo nuevo', hint: 'Catálogo sin ver' },
  { value: 'resume', label: 'Retomar a medias', hint: 'Tu lista en curso' },
  { value: 'surprise', label: 'Sorpréndeme', hint: 'Joyas menos obvias' },
];

export function SelectorPanel({
  prefs,
  loading,
  hasResults,
  onChange,
  onSubmit,
}: SelectorPanelProps) {
  function handleFormSubmit(event: React.FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-5"
      aria-label="Selector Cero Pensar"
    >
      <div>
        <h2 className="font-editorial text-xl font-semibold text-[var(--text)]">
          ¿Qué te apetece hoy?
        </h2>
        <p className="text-sm text-[var(--muted)] mt-0.5">
          Elige tres ajustes rápidos y recibe exactamente 3 opciones en tus plataformas de España.
        </p>
      </div>

      <fieldset className="border-0 p-0 m-0">
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">Tiempo disponible</legend>
        <div className="grid grid-cols-1 gap-2">
          {TIME_OPTIONS.map((opt) => {
            const active = prefs.timeBudget === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, timeBudget: opt.value })}
                className={`w-full text-left rounded-lg border px-3.5 py-2.5 cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)]/60 text-[var(--text)] hover:border-[var(--muted)]'
                }`}
              >
                <span className="font-medium text-sm">{opt.label}</span>
                <span className="text-xs text-[var(--muted)]">{opt.hint}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="border-0 p-0 m-0">
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">Energía</legend>
        <div className="grid grid-cols-1 gap-2">
          {ENERGY_OPTIONS.map((opt) => {
            const active = prefs.energy === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, energy: opt.value })}
                className={`w-full text-left rounded-lg border px-3.5 py-2.5 cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)]/60 text-[var(--text)] hover:border-[var(--muted)]'
                }`}
              >
                <span className="font-medium text-sm">{opt.label}</span>
                <span className="text-xs text-[var(--muted)]">{opt.hint}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="border-0 p-0 m-0">
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">Modo</legend>
        <div className="grid grid-cols-1 gap-2">
          {MODE_OPTIONS.map((opt) => {
            const active = prefs.mode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, mode: opt.value })}
                className={`w-full text-left rounded-lg border px-3.5 py-2.5 cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)]/60 text-[var(--text)] hover:border-[var(--muted)]'
                }`}
              >
                <span className="font-medium text-sm">{opt.label}</span>
                <span className="text-xs text-[var(--muted)]">{opt.hint}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="mood-note" className="block text-sm font-semibold text-[var(--text)]">
          Matiz opcional para hoy
        </label>
        <input
          id="mood-note"
          type="text"
          maxLength={140}
          value={prefs.moodNote}
          onChange={(e) => onChange({ ...prefs, moodNote: e.target.value })}
          placeholder="Ej. ciencia ficción espacial o thriller británico"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-4 py-3 text-sm font-semibold cursor-pointer disabled:opacity-65 transition-colors"
      >
        {loading ? (
          <>
            <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
            Consultando catálogo…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {hasResults ? 'Buscar otras 3 opciones' : 'Elegir 3 opciones'}
          </>
        )}
      </button>
    </form>
  );
}
