import { RefreshCw, Sparkles } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  RESULT_COUNT_OPTIONS,
  type EnergyLevel,
  type Language,
  type MediaFilter,
  type SelectionMode,
  type SelectionPreferences,
  type TimeBudget,
} from '../types';

interface SelectorPanelProps {
  lang: Language;
  prefs: SelectionPreferences;
  loading: boolean;
  hasResults: boolean;
  autoReload: boolean;
  onChange: (next: SelectionPreferences) => void;
  onToggleAutoReload: (enabled: boolean) => void;
  onSubmit: () => void;
}

const MEDIA_FILTER_VALUES: MediaFilter[] = ['movie', 'tv', 'all'];
const TIME_VALUES: TimeBudget[] = ['short', 'medium', 'any'];
const ENERGY_VALUES: EnergyLevel[] = ['unwind', 'hooked', 'dense'];
const MODE_VALUES: SelectionMode[] = ['new', 'resume', 'surprise'];

export function SelectorPanel({
  lang,
  prefs,
  loading,
  hasResults,
  autoReload,
  onChange,
  onToggleAutoReload,
  onSubmit,
}: SelectorPanelProps) {
  const t = TRANSLATIONS[lang];
  const s = t.selector;

  function handleFormSubmit(event: React.FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4"
      aria-label={s.ariaLabel}
    >
      <div>
        <h2 className="font-editorial text-xl font-semibold text-[var(--text)]">{s.heading}</h2>
        <p className="text-sm text-[var(--muted)] mt-0.5">{s.subtitle(prefs.resultCount)}</p>
      </div>

      <fieldset className="border-0 p-0 m-0">
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">{s.mediaLegend}</legend>
        <div className="grid grid-cols-[1fr_1fr_1.45fr] gap-1.5">
          {MEDIA_FILTER_VALUES.map((value) => {
            const active = prefs.mediaFilter === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, mediaFilter: value })}
                className={`rounded-lg border px-2 py-2 text-xs font-medium cursor-pointer text-center whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--surface-2)]/60 text-[var(--text)] hover:border-[var(--muted)]'
                }`}
              >
                {t.mediaFilterLabels[value]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="border-0 p-0 m-0">
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">{s.countLegend}</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {RESULT_COUNT_OPTIONS.map((count) => {
            const active = prefs.resultCount === count;
            return (
              <button
                key={count}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, resultCount: count })}
                className={`rounded-lg border px-2 py-2 text-sm font-medium cursor-pointer text-center transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--surface-2)]/60 text-[var(--text)] hover:border-[var(--muted)]'
                }`}
              >
                {s.countOption(count)}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="border-0 p-0 m-0">
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">{s.timeLegend}</legend>
        <div className="grid grid-cols-1 gap-1.5">
          {TIME_VALUES.map((value) => {
            const opt = s.timeOptions[value];
            const active = prefs.timeBudget === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, timeBudget: value })}
                className={`w-full text-left rounded-lg border px-3.5 py-2 cursor-pointer flex items-center justify-between gap-2 ${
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
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">{s.energyLegend}</legend>
        <div className="grid grid-cols-1 gap-1.5">
          {ENERGY_VALUES.map((value) => {
            const opt = s.energyOptions[value];
            const active = prefs.energy === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, energy: value })}
                className={`w-full text-left rounded-lg border px-3.5 py-2 cursor-pointer flex items-center justify-between gap-2 ${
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
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">{s.modeLegend}</legend>
        <div className="grid grid-cols-1 gap-1.5">
          {MODE_VALUES.map((value) => {
            const opt = s.modeOptions[value];
            const active = prefs.mode === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...prefs, mode: value })}
                className={`w-full text-left rounded-lg border px-3.5 py-2 cursor-pointer flex items-center justify-between gap-2 ${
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
          {s.moodLabel}
        </label>
        <input
          id="mood-note"
          type="text"
          maxLength={140}
          value={prefs.moodNote}
          onChange={(e) => onChange({ ...prefs, moodNote: e.target.value })}
          placeholder={s.moodPlaceholder}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
        />
      </div>

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-4 py-2.5 text-sm font-semibold cursor-pointer transition-colors"
      >
        {loading ? (
          <>
            <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
            {s.submitLoading}
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {hasResults ? s.submitWithResults(prefs.resultCount) : s.submitFirst(prefs.resultCount)}
          </>
        )}
      </button>

      <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p id="auto-reload-label" className="text-xs font-semibold text-[var(--text)]">
            {s.autoReloadLabel}
          </p>
          <p className="text-[11px] text-[var(--muted)] leading-snug mt-0.5">{s.autoReloadHint}</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={autoReload}
          aria-labelledby="auto-reload-label"
          onClick={() => onToggleAutoReload(!autoReload)}
          className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
            autoReload
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
              : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:text-[var(--text)]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              autoReload ? 'bg-[var(--accent-fg)]' : 'bg-[var(--muted)]'
            }`}
          />
          {autoReload ? s.autoReloadOn : s.autoReloadOff}
        </button>
      </div>
    </form>
  );
}
