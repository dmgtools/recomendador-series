import { CheckCircle2, KeyRound, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import { verifyTmdbToken } from '../services/tmdb';
import type { ApiSettings, Language } from '../types';

interface SettingsViewProps {
  lang: Language;
  settings: ApiSettings;
  onSaveSettings: (next: ApiSettings) => void;
  onClearKeys: () => void;
}

export function SettingsView({
  lang,
  settings,
  onSaveSettings,
  onClearKeys,
}: SettingsViewProps) {
  const t = TRANSLATIONS[lang].settings;

  const [tmdbToken, setTmdbToken] = useState(settings.tmdbToken);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [testingTmdb, setTestingTmdb] = useState(false);

  function handleSave(event: React.FormEvent) {
    event.preventDefault();
    onSaveSettings({
      tmdbToken: tmdbToken.trim(),
    });
    setStatusMessage(t.savedStatus);
  }

  async function handleTestTmdb() {
    if (!tmdbToken.trim()) {
      setStatusMessage(t.enterTokenFirst);
      return;
    }
    setTestingTmdb(true);
    setStatusMessage(null);
    try {
      const ok = await verifyTmdbToken(tmdbToken, fetch, lang);
      setStatusMessage(ok ? t.tmdbVerified : t.tmdbRejected);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : t.tmdbConnectError);
    } finally {
      setTestingTmdb(false);
    }
  }

  function handleClear() {
    setTmdbToken('');
    onClearKeys();
    setStatusMessage(t.clearedStatus);
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold">{t.heading}</h1>
        <p className="text-sm text-[var(--muted)] mt-1">
          {t.subtitleBeforeCode}
          <code>localStorage</code>
          {t.subtitleAfterCode}
        </p>
      </div>

      <div className="rounded-xl border border-[var(--teal)]/40 bg-[var(--teal-bg)] p-4 flex items-start gap-3 text-sm">
        <ShieldCheck className="h-5 w-5 text-[var(--teal)] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[var(--text)]">{t.localBannerTitle}</p>
          <p className="text-[var(--muted)]">{t.localBannerBody}</p>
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
              {t.tmdbLabel}
            </label>
            <a
              href="https://www.themoviedb.org/settings/api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline"
            >
              {t.tmdbLink}
            </a>
          </div>
          <input
            id="tmdb-token"
            type="password"
            autoComplete="off"
            value={tmdbToken}
            onChange={(e) => setTmdbToken(e.target.value)}
            placeholder={t.tmdbPlaceholder}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[var(--muted)]">{t.tmdbHint}</p>
            <button
              type="button"
              onClick={handleTestTmdb}
              disabled={testingTmdb || !tmdbToken.trim()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {testingTmdb ? t.testingBtn : t.testBtn}
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--danger)] px-3.5 py-2 text-sm text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {t.clearBtn}
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-5 py-2.5 text-sm font-semibold cursor-pointer"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          {t.saveBtn}
        </button>
      </div>
    </form>
  );
}
