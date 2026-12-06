import React from 'react';
import type { MagazineIssue } from '../../types/editorial';

interface MagazineCoverProps {
  magazine: MagazineIssue;
  size?: 'shelf' | 'grid' | 'reader';
  className?: string;
}

/**
 * Individually art-directed collectible magazine cover.
 * Supports photographic covers as well as Swiss-editorial geometric SVG plates
 * so every publication maintains a distinct print identity.
 */
export const MagazineCover: React.FC<MagazineCoverProps> = ({
  magazine,
  size = 'grid',
  className = '',
}) => {
  const isCompact = size === 'shelf';
  const isReader = size === 'reader';

  const mastheadSize = isReader
    ? 'text-[clamp(2.2rem,5.2vw,3.6rem)]'
    : isCompact
      ? 'text-[1.65rem]'
      : 'text-[2.1rem] sm:text-[2.35rem]';

  const headlineSize = isReader
    ? 'text-[clamp(1.25rem,2.6vw,2rem)]'
    : isCompact
      ? 'text-sm'
      : 'text-base sm:text-lg';

  const renderGraphicArtwork = () => {
    if (magazine.coverSvgVariant === 'signal-grid') {
      return (
        <div className="absolute inset-0 bg-[#E6DACA] overflow-hidden">
          <svg
            viewBox="0 0 360 480"
            className="w-full h-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <pattern id="signal-lines" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#171613" strokeOpacity="0.09" strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width="360" height="480" fill="url(#signal-lines)" />
            <circle cx="180" cy="246" r="112" fill="none" stroke="#171613" strokeWidth="1.2" />
            <circle cx="180" cy="246" r="78" fill="#947653" fillOpacity="0.22" stroke="#171613" strokeWidth="0.9" />
            <circle cx="180" cy="246" r="42" fill="#171613" />
            <line x1="36" y1="246" x2="324" y2="246" stroke="#171613" strokeWidth="0.85" />
            <line x1="180" y1="110" x2="180" y2="382" stroke="#171613" strokeWidth="0.85" />
            <path d="M 60 320 Q 130 205 180 246 T 300 180" fill="none" stroke="#947653" strokeWidth="2.2" />
          </svg>
        </div>
      );
    }

    return (
      <div className="absolute inset-0 bg-[#1B1916] overflow-hidden">
        <svg
          viewBox="0 0 360 480"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect x="28" y="102" width="304" height="260" fill="none" stroke="#EDE5D5" strokeOpacity="0.25" strokeWidth="1" />
          <path
            d="M 88 362 L 88 228 A 92 92 0 0 1 272 228 L 272 362"
            fill="#947653"
            fillOpacity="0.24"
            stroke="#EDE5D5"
            strokeOpacity="0.7"
            strokeWidth="1.25"
          />
          <path
            d="M 124 362 L 124 240 A 56 56 0 0 1 236 240 L 236 362"
            fill="none"
            stroke="#EDE5D5"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          <line x1="28" y1="286" x2="332" y2="286" stroke="#EDE5D5" strokeOpacity="0.2" strokeWidth="0.8" />
        </svg>
      </div>
    );
  };

  const isLightCover = magazine.coverTone === 'warm-light' || magazine.coverTone === 'sand-graphic';
  const textPrimary = isLightCover ? 'text-[#171613]' : 'text-[#F5F0E6]';
  const textSecondary = isLightCover ? 'text-[#4B463E]' : 'text-[#E5D9C5]/90';
  const dividerColor = isLightCover ? 'border-[#171613]/25' : 'border-[#F5F0E6]/30';

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden select-none shadow-[0_14px_30px_-14px_rgba(23,22,19,0.45)] border border-[#171613]/15 ${className}`}
    >
      {/* Background artwork */}
      {magazine.coverImage ? (
        <>
          <img
            src={magazine.coverImage}
            alt={`${magazine.publication} ${magazine.issueNumber} cover`}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Measured editorial contrast scrims (subtle top + bottom for crisp typography) */}
          {isLightCover ? (
            <div className="absolute inset-0 bg-gradient-to-b from-[#F5F0E6]/85 via-[#F5F0E6]/10 to-[#F5F0E6]/95" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-[#171613]/68 via-[#171613]/12 to-[#171613]/82" />
          )}
        </>
      ) : (
        renderGraphicArtwork()
      )}

      {/* Realistic physical magazine spine crease highlight */}
      <div className="absolute inset-y-0 left-0 w-4 magazine-spine-left pointer-events-none" />

      {/* Cover Typography Composition */}
      <div className={`relative z-10 h-full flex flex-col justify-between p-4 sm:p-5 ${textPrimary}`}>
        {/* Top Masthead */}
        <div>
          <div
            className={`flex items-center justify-between text-[9px] sm:text-[10px] tracking-[0.14em] uppercase pb-2 border-b ${dividerColor} ${textSecondary}`}
          >
            <span>{magazine.issueNumber}</span>
            <span>{magazine.publishedDate}</span>
          </div>

          <div
            className={`font-display leading-[0.94] mt-2.5 ${mastheadSize} ${
              magazine.mastheadStyle === 'bodoni-italic'
                ? 'italic font-medium tracking-[-0.01em] text-center'
                : magazine.mastheadStyle === 'editorial-tracked'
                  ? 'font-normal tracking-[0.18em] text-center'
                  : magazine.mastheadStyle === 'minimal-monolith'
                    ? 'font-bold tracking-[0.06em] text-left'
                    : magazine.mastheadStyle === 'split-folio'
                      ? 'font-semibold tracking-[0.08em] text-center'
                      : 'font-semibold tracking-[0.03em] text-center'
            }`}
          >
            {magazine.title}
          </div>

          {!isCompact && (
            <p className={`text-[10px] tracking-[0.08em] mt-1.5 text-center ${textSecondary}`}>
              {magazine.coverLabel}
            </p>
          )}
        </div>

        {/* Bottom Cover Lines + Barcode Footer */}
        <div>
          <h3 className={`font-display font-medium leading-[1.08] ${headlineSize}`}>
            {magazine.coverHeadline}
          </h3>

          {!isCompact && (
            <ul className={`mt-2 space-y-0.5 text-[10px] sm:text-[11px] leading-snug ${textSecondary}`}>
              {magazine.coverSubheads.slice(0, 2).map((line) => (
                <li key={line} className="truncate">
                  {line}
                </li>
              ))}
            </ul>
          )}

          {/* Editorial ISSN & minimalist print barcode */}
          <div
            className={`mt-3 pt-2 border-t ${dividerColor} flex items-end justify-between gap-2 text-[8px] sm:text-[9px] tracking-[0.08em] ${textSecondary}`}
          >
            <div className="min-w-0 truncate">
              <div className="font-medium">{magazine.priceLabel}</div>
              {!isCompact && <div className="opacity-80 truncate">{magazine.issn}</div>}
            </div>
            {/* Authentic print barcode motif */}
            <div className="flex items-stretch gap-[1.5px] h-4 shrink-0 opacity-80" aria-hidden="true">
              {[2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1].map((w, idx) => (
                <span
                  key={idx}
                  className={isLightCover ? 'bg-[#171613]' : 'bg-[#F5F0E6]'}
                  style={{ width: `${w}px` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
