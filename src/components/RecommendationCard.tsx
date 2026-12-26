import { ExternalLink, Eye, HeartCrack, Play, Star, ThumbsDown } from 'lucide-react';
import { PLATFORMS } from '../data/platforms';
import { TRANSLATIONS } from '../i18n/translations';
import type { CatalogItem, Language, Recommendation } from '../types';
import { Poster } from './Poster';
import { StarRating } from './StarRating';

interface RecommendationCardProps {
  lang: Language;
  recommendation: Recommendation;
  rating?: number;
  onWatchNow: (item: CatalogItem) => void;
  onMarkWatched: (item: CatalogItem) => void;
  onDismiss: (item: CatalogItem) => void;
  onHateIt: (item: CatalogItem) => void;
  onRate: (item: CatalogItem, value: number) => void;
  onFavorite: (item: CatalogItem) => void;
}

export function RecommendationCard({
  lang,
  recommendation,
  rating,
  onWatchNow,
  onMarkWatched,
  onDismiss,
  onHateIt,
  onRate,
  onFavorite,
}: RecommendationCardProps) {
  const t = TRANSLATIONS[lang].card;
  const { item, slot, slotLabel, reason } = recommendation;
  const isPrimary = slot === 'primary';
  const isExtra = slot === 'extra';

  const primaryPlatformId = item.platforms[0] ?? 'netflix';
  const primaryPlatformName = PLATFORMS[primaryPlatformId]?.shortName ?? primaryPlatformId;

  const slotBadgeClasses = isPrimary
    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
    : isExtra
      ? 'border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]'
      : 'bg-[var(--teal-bg)] text-[var(--teal)]';

  const baseActionBtn =
    'inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors';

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
          className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${slotBadgeClasses}`}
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
        <Poster lang={lang} item={item} size={isPrimary ? 'large' : 'compact'} />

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
                <span>{item.mediaType === 'tv' ? t.series : t.movie}</span>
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

          <div className="space-y-2.5 pt-1">
            <StarRating
              lang={lang}
              title={item.title}
              mediaType={item.mediaType}
              rating={rating}
              onRate={(value) => onRate(item, value)}
              onFavorite={() => onFavorite(item)}
            />

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onWatchNow(item)}
                title={t.watchNowTitle(primaryPlatformName)}
                className={`${baseActionBtn} border-[var(--accent)]/80 bg-[var(--surface-2)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/15 text-[var(--text)] font-semibold`}
              >
                <Play className="h-4 w-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span>{t.watchNow}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[var(--muted)] shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onMarkWatched(item)}
                title={t.markWatchedTitle}
                className={`${baseActionBtn} border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] text-[var(--text)]`}
              >
                <Eye className="h-4 w-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
                <span>{t.markWatched}</span>
              </button>

              <button
                type="button"
                onClick={() => onDismiss(item)}
                title={t.dismissTitle}
                className={`${baseActionBtn} border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--danger)] hover:bg-[var(--danger-bg)] text-[var(--text)] hover:text-[var(--danger)]`}
              >
                <ThumbsDown className="h-4 w-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
                <span>{t.dismiss}</span>
              </button>

              <button
                type="button"
                onClick={() => onHateIt(item)}
                title={t.hateItTitle}
                className={`${baseActionBtn} border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--danger)] hover:bg-[var(--danger-bg)] text-[var(--text)] hover:text-[var(--danger)]`}
              >
                <HeartCrack className="h-4 w-4 text-[var(--danger)] shrink-0" aria-hidden="true" />
                <span>{t.hateIt}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
