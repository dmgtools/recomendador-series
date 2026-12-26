import { Heart, Star } from 'lucide-react';
import { useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, MediaType } from '../types';

interface StarRatingProps {
  lang: Language;
  title: string;
  mediaType: MediaType;
  rating?: number;
  compact?: boolean;
  onRate: (value: number) => void;
  onFavorite: () => void;
}

function formatScore(value: number, lang: Language): string {
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return lang === 'es' ? formatted.replace('.', ',') : formatted;
}

export function StarRating({
  lang,
  title,
  mediaType,
  rating,
  compact = false,
  onRate,
  onFavorite,
}: StarRatingProps) {
  const t = TRANSLATIONS[lang].card;
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const displayedValue = hoverValue ?? rating ?? 0;
  const isFavorite = rating === 5;
  const starSize = compact ? 'h-4 w-4' : 'h-5 w-5';

  function computeHoverRating(event: React.MouseEvent<HTMLDivElement>): number {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    return Math.round(ratio * 10) / 2;
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-2.5 ${
        compact ? '' : 'rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2'
      }`}
    >
      {!compact && (
        <span className="text-xs font-semibold text-[var(--muted)] shrink-0">
          {t.ratingLabel}:
        </span>
      )}

      <div
        className="relative inline-flex items-center gap-1 rounded-md px-1 py-1.5 focus-within:outline-2 focus-within:outline-[var(--focus-ring)] focus-within:outline-offset-1"
        onMouseMove={(event) => setHoverValue(computeHoverRating(event))}
        onMouseLeave={() => setHoverValue(null)}
      >
        <div className="flex items-center gap-0.5 pointer-events-none" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((starIndex) => {
            const full = displayedValue >= starIndex;
            const half = !full && displayedValue >= starIndex - 0.5;
            return (
              <span key={starIndex} className={`relative inline-block ${starSize}`}>
                <Star className={`${starSize} text-[var(--muted)]/75`} />
                {full && (
                  <Star
                    className={`${starSize} absolute inset-0 text-[var(--accent)] fill-[var(--accent)]`}
                  />
                )}
                {half && (
                  <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
                    <Star
                      className={`${starSize} text-[var(--accent)] fill-[var(--accent)]`}
                    />
                  </span>
                )}
              </span>
            );
          })}
        </div>

        <input
          type="range"
          min={0}
          max={5}
          step={0.5}
          value={rating ?? 0}
          aria-label={t.ratingAria(title)}
          aria-valuetext={rating === undefined ? t.unrated : t.ratingValueText(rating)}
          onChange={(event) => onRate(Number(event.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer m-0"
        />
      </div>

      <span className="text-xs font-medium text-[var(--text)] min-w-[3.75rem] tabular-nums">
        {hoverValue !== null
          ? `${formatScore(hoverValue, lang)} / 5`
          : rating !== undefined
            ? `${formatScore(rating, lang)} / 5`
            : t.unrated}
      </span>

      <button
        type="button"
        onClick={onFavorite}
        aria-pressed={isFavorite}
        title={t.favoriteTitle(mediaType)}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
          isFavorite
            ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text)]'
            : 'border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] text-[var(--text)]'
        }`}
      >
        <Heart
          className={`h-3.5 w-3.5 shrink-0 ${
            isFavorite ? 'text-[var(--accent)] fill-[var(--accent)]' : 'text-[var(--muted)]'
          }`}
          aria-hidden="true"
        />
        <span>{isFavorite ? t.favoriteActive : t.favoriteBtn}</span>
      </button>
    </div>
  );
}
