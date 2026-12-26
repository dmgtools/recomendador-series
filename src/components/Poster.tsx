import { PLATFORMS } from '../data/platforms';
import { TRANSLATIONS } from '../i18n/translations';
import type { CatalogItem, Language } from '../types';

interface PosterProps {
  lang: Language;
  item: CatalogItem;
}

export function Poster({ lang, item }: PosterProps) {
  const t = TRANSLATIONS[lang].card;
  const frameClasses = 'w-32 sm:w-36 aspect-[2/3] shrink-0 self-start';

  if (item.posterUrl) {
    return (
      <div
        className={`${frameClasses} rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-center`}
      >
        <img
          src={item.posterUrl}
          alt={t.posterAlt(item.title)}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  const primaryPlatform = item.platforms[0] ? PLATFORMS[item.platforms[0]] : null;
  const accentStripe = primaryPlatform?.badgeColor ?? '#E2A83B';

  return (
    <div
      aria-hidden="true"
      className={`${frameClasses} rounded-lg border border-[var(--border)] bg-[var(--surface-2)] relative overflow-hidden flex flex-col justify-between p-3 select-none`}
    >
      <div
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ backgroundColor: accentStripe }}
      />
      <div className="text-[11px] font-medium text-[var(--muted)] pt-1 leading-tight">
        {item.mediaType === 'tv' ? t.series : t.movie}
        {item.year > 0 ? ` · ${item.year}` : ''}
      </div>
      <div className="font-editorial font-semibold leading-snug text-[var(--text)] line-clamp-3 break-words text-sm sm:text-base">
        {item.title}
      </div>
      <div className="text-[11px] font-medium text-[var(--muted)] truncate">
        {primaryPlatform?.shortName ?? t.catalogFallback}
      </div>
    </div>
  );
}
