import { Bookmark, Check, Play, Star, X } from 'lucide-react';
import { PLATFORMS } from '../data/platforms';
import type { CatalogItem, Recommendation } from '../types';
import { Poster } from './Poster';

interface RecommendationCardProps {
  recommendation: Recommendation;
  isSaved: boolean;
  onWatchNow: (item: CatalogItem) => void;
  onSaveLater: (item: CatalogItem) => void;
  onDismiss: (item: CatalogItem) => void;
}

export function RecommendationCard({
  recommendation,
  isSaved,
  onWatchNow,
  onSaveLater,
  onDismiss,
}: RecommendationCardProps) {
  const { item, slot, slotLabel, reason } = recommendation;
  const isPrimary = slot === 'primary';

  return (
    <article
      aria-label={`${slotLabel}: ${item.title}`}
      className={`rounded-xl border ${
        isPrimary
          ? 'bg-[var(--surface)] border-[var(--accent)]/60 p-5 sm:p-6'
          : 'bg-[var(--surface)] border-[var(--border)] p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span
          className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${
            isPrimary
              ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
              : 'bg-[var(--teal-bg)] text-[var(--teal)]'
          }`}
        >
          {slotLabel}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {item.platforms.map((platformId) => {
            const meta = PLATFORMS[platformId];
            return (
              <span
                key={platformId}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-medium text-[var(--text)]"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: meta?.badgeColor ?? '#888' }}
                />
                {meta?.shortName ?? platformId}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        <Poster item={item} size={isPrimary ? 'large' : 'compact'} />

        <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div>
              <h2
                className={`font-editorial font-semibold tracking-tight text-[var(--text)] ${
                  isPrimary ? 'text-2xl sm:text-3xl leading-tight' : 'text-xl leading-snug'
                }`}
              >
                {item.title}
                {item.year > 0 && (
                  <span className="font-sans text-base font-normal text-[var(--muted)] ml-2">
                    ({item.year})
                  </span>
                )}
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)] flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{item.mediaType === 'tv' ? 'Serie' : 'Película'}</span>
                <span>{item.runtimeLabel}</span>
                {item.voteAverage > 0 && (
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--text)]">
                    <Star className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    {item.voteAverage.toFixed(1)}
                  </span>
                )}
                {item.genres.length > 0 && <span>{item.genres.slice(0, 3).join(', ')}</span>}
              </p>
            </div>

            <p className="border-l-2 border-[var(--accent)] pl-3 text-sm sm:text-[15px] text-[var(--text)] leading-relaxed">
              {reason}
            </p>

            {item.overview && (
              <p className="text-sm text-[var(--muted)] line-clamp-3 leading-relaxed">
                {item.overview}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onWatchNow(item)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-3.5 py-2 text-sm font-semibold cursor-pointer transition-colors"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Ver ahora
            </button>

            <button
              type="button"
              onClick={() => onSaveLater(item)}
              disabled={isSaved}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] text-[var(--text)] disabled:opacity-65 px-3 py-2 text-sm font-medium cursor-pointer disabled:cursor-default transition-colors"
            >
              {isSaved ? (
                <>
                  <Check className="h-4 w-4 text-[var(--teal)]" aria-hidden="true" />
                  Guardada
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  Para luego
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onDismiss(item)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-transparent hover:border-[var(--danger)]/50 hover:bg-[var(--danger-bg)] text-[var(--muted)] hover:text-[var(--danger)] px-3 py-2 text-sm font-medium cursor-pointer transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Descartar
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
