import { PLATFORMS } from '../data/platforms';
import type { CatalogItem } from '../types';

interface PosterProps {
  item: CatalogItem;
  size?: 'large' | 'compact';
}

export function Poster({ item, size = 'large' }: PosterProps) {
  const dimensions =
    size === 'large'
      ? 'w-32 sm:w-44 aspect-[2/3] shrink-0'
      : 'w-20 sm:w-24 aspect-[2/3] shrink-0';

  if (item.posterUrl) {
    return (
      <img
        src={item.posterUrl}
        alt={`Cartel de ${item.title}`}
        loading="lazy"
        className={`${dimensions} rounded-lg object-cover border border-[var(--border)] bg-[var(--surface-2)]`}
      />
    );
  }

  const primaryPlatform = item.platforms[0] ? PLATFORMS[item.platforms[0]] : null;
  const accentStripe = primaryPlatform?.badgeColor ?? '#E2A83B';

  const isCompact = size === 'compact';

  return (
    <div
      aria-hidden="true"
      className={`${dimensions} rounded-lg border border-[var(--border)] bg-[var(--surface-2)] relative overflow-hidden flex flex-col justify-between ${
        isCompact ? 'p-2' : 'p-3'
      } select-none`}
    >
      <div
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ backgroundColor: accentStripe }}
      />
      <div className="text-[10px] sm:text-[11px] font-medium text-[var(--muted)] pt-1 leading-tight">
        {item.mediaType === 'tv' ? 'Serie' : 'Película'}
        {item.year > 0 ? ` · ${item.year}` : ''}
      </div>
      <div
        className={`font-editorial font-semibold leading-snug text-[var(--text)] line-clamp-3 break-words ${
          isCompact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
        }`}
      >
        {item.title}
      </div>
      <div className="text-[10px] sm:text-[11px] font-medium text-[var(--muted)] truncate">
        {primaryPlatform?.shortName ?? 'Catálogo ES'}
      </div>
    </div>
  );
}
