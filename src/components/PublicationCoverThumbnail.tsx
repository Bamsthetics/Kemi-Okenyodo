import React, { useState } from 'react';
import { Publication } from '../data/publicationsData';

interface PublicationCoverThumbnailProps {
  publication: Pick<
    Publication,
    'title' | 'category' | 'year' | 'institution' | 'formatLabel' | 'coverImageUrl'
  >;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', string> = {
  xs: 'w-11 aspect-[3/4]',
  sm: 'w-20 aspect-[3/4]',
  md: 'w-24 sm:w-28 aspect-[3/4]',
  lg: 'w-28 sm:w-36 aspect-[3/4]',
  xl: 'w-44 sm:w-52 aspect-[3/4]',
};

export const PublicationCoverThumbnail: React.FC<PublicationCoverThumbnailProps> = ({
  publication,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const hasCustomImage = Boolean(publication.coverImageUrl) && !imgFailed;
  const isForestCover = publication.category === 'Books' || publication.category === 'Reports';
  const isXl = size === 'xl';

  if (hasCustomImage) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-md overflow-hidden border border-[#17332A]/15 bg-[#EFECE6] shadow-[0_10px_24px_-10px_rgba(23,51,42,0.28)] ${className}`}
      >
        <img
          src={publication.coverImageUrl}
          alt={`Cover of ${publication.title}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover block"
        />
      </div>
    );
  }

  // Authoritative Academic Cover Preview Card fallback (no duplicate title — shows Document Type, Year & Publisher)
  if (size === 'xs') {
    return (
      <div
        aria-hidden="true"
        className={`${SIZE_CLASSES.xs} shrink-0 rounded-sm overflow-hidden border shadow-xs flex flex-col justify-between p-1.5 select-none ${
          isForestCover
            ? 'bg-[#17332A] border-[#C58B64]/45 text-[#F7F4EE]'
            : 'bg-[#EFECE6] border-[#17332A]/25 text-[#17332A]'
        } ${className}`}
      >
        <div className="flex items-center justify-between text-[7px] font-sans font-semibold tabular-nums opacity-85">
          <span>{publication.year}</span>
        </div>
        <div className="h-px w-full bg-[#B55D35]/60" />
        <div className="font-serif text-[7px] font-semibold leading-tight line-clamp-2">
          {publication.formatLabel}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-md overflow-hidden border shadow-[0_10px_24px_-10px_rgba(23,51,42,0.24)] relative flex flex-col justify-between select-none ${
        isXl ? 'p-4 sm:p-5' : 'p-2.5 sm:p-3'
      } ${
        isForestCover
          ? 'bg-[#17332A] border-[#C58B64]/45 text-[#F7F4EE]'
          : 'bg-[#EFECE6] border-[#17332A]/20 text-[#17332A]'
      } ${className}`}
    >
      {/* Inner archival hairline frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-[3px] border ${
          isXl ? 'inset-2.5' : 'inset-1.5'
        } ${isForestCover ? 'border-[#C58B64]/25' : 'border-[#17332A]/12'}`}
      />

      {/* Top row: Document Type & Year */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <span
          className={`font-sans font-semibold uppercase tracking-[0.1em] leading-tight line-clamp-2 ${
            isXl ? 'text-[10px]' : 'text-[8px] sm:text-[9px]'
          } ${isForestCover ? 'text-[#C58B64]' : 'text-[#B55D35]'}`}
        >
          {publication.formatLabel}
        </span>
        <span
          className={`font-sans font-semibold tabular-nums shrink-0 ${
            isXl ? 'text-[11px]' : 'text-[9px]'
          } ${isForestCover ? 'text-[#F7F4EE]/85' : 'text-[#17332A]/80'}`}
        >
          {publication.year}
        </span>
      </div>

      {/* Center: Publisher / Institution Folio Display (avoids duplicating the card heading) */}
      <div className={`relative z-10 my-auto ${isXl ? 'py-3 space-y-3' : 'py-1.5 space-y-1.5'}`}>
        <div
          className={`h-[1.5px] ${isXl ? 'w-9' : 'w-5'} ${
            isForestCover ? 'bg-[#C58B64]' : 'bg-[#B55D35]'
          }`}
        />
        <p
          className={`font-serif font-semibold leading-snug ${
            isXl
              ? 'text-base sm:text-[18px] line-clamp-4'
              : 'text-[11px] sm:text-xs line-clamp-3'
          } ${isForestCover ? 'text-[#F7F4EE]' : 'text-[#17332A]'}`}
        >
          {publication.institution}
        </p>
      </div>

      {/* Bottom: Category & Archival Format Footer */}
      <div
        className={`relative z-10 border-t font-sans uppercase tracking-[0.1em] flex items-center justify-between gap-1 ${
          isXl ? 'pt-2.5 text-[9px]' : 'pt-1.5 text-[7.5px]'
        } ${
          isForestCover
            ? 'border-[#F7F4EE]/15 text-[#F7F4EE]/70'
            : 'border-[#17332A]/15 text-[#5C5852]'
        }`}
      >
        <span className="truncate">{publication.category}</span>
        <span className="shrink-0 font-semibold">PDF</span>
      </div>
    </div>
  );
};
