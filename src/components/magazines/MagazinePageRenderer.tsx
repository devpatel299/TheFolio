import React from 'react';
import type { MagazineIssue, MagazinePage } from '../../types/editorial';
import { MagazineCover } from './MagazineCover';

interface MagazinePageRendererProps {
  magazine: MagazineIssue;
  page: MagazinePage;
  side?: 'left' | 'right' | 'single';
  compact?: boolean;
}

/**
 * Renders all 12 distinct physical magazine editorial page layouts
 * on warm archival paper (#F5F0E6) with natural margins and running folios.
 */
export const MagazinePageRenderer: React.FC<MagazinePageRendererProps> = ({
  magazine,
  page,
  side = 'single',
  compact = false,
}) => {
  if (page.layout === 'cover') {
    return <MagazineCover magazine={magazine} size={compact ? 'shelf' : 'reader'} className="h-full" />;
  }

  const gutterOverlay =
    side === 'left'
      ? 'magazine-gutter-left'
      : side === 'right'
        ? 'magazine-gutter-right'
        : '';

  const pageBg =
    page.accentTone === 'sand'
      ? 'bg-[#EAE0CE] text-[#171613]'
      : page.accentTone === 'ink'
        ? 'bg-[#191815] text-[#F5F0E6]'
        : 'bg-[#F5F0E6] text-[#171613]';

  const renderRunningFolio = (lightOnDark = false) => {
    if (compact) return null;
    const muted = lightOnDark ? 'text-[#F5F0E6]/75' : 'text-[#625D53]';
    const border = lightOnDark ? 'border-[#F5F0E6]/25' : 'border-[#D6CBB9]';
    return (
      <div
        className={`flex items-center justify-between text-[9px] sm:text-[10px] tracking-[0.12em] uppercase pb-2 mb-3 border-b ${border} ${muted} shrink-0`}
      >
        <span className="truncate">{magazine.title} · {magazine.issueNumber}</span>
        <span className="truncate ml-2">{page.sectionLabel}</span>
      </div>
    );
  };

  const renderFooterFolio = (lightOnDark = false) => {
    if (compact) return null;
    const muted = lightOnDark ? 'text-[#F5F0E6]/80' : 'text-[#625D53]';
    return (
      <div
        className={`mt-auto pt-3 flex items-center justify-between text-[10px] tracking-[0.08em] ${muted} shrink-0`}
      >
        <span className="truncate">{magazine.publication}</span>
        <span className="font-medium tabular-nums">p. {String(page.pageNumber).padStart(2, '0')}</span>
      </div>
    );
  };

  // Layout 4: Full-Bleed Archival Photographic Plate
  if (page.layout === 'full-bleed') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#171613] text-[#F5F0E6] select-none">
        {page.imageUrl && (
          <img
            src={page.imageUrl}
            alt={page.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#171613]/85 via-transparent to-[#171613]/45" />
        <div className={`relative z-10 h-full flex flex-col justify-between ${compact ? 'p-2' : 'p-5 sm:p-7'}`}>
          {renderRunningFolio(true)}
          <div className="mt-auto">
            <h3 className={`font-display font-medium leading-tight ${compact ? 'text-[10px]' : 'text-xl sm:text-2xl'}`}>
              {page.title}
            </h3>
            {!compact && page.caption && (
              <p className="mt-1.5 font-serif italic text-xs sm:text-[13px] text-[#E5D9C5] leading-relaxed max-w-[44ch]">
                {page.caption}
              </p>
            )}
            {!compact && page.credit && (
              <p className="mt-1 text-[10px] tracking-[0.08em] uppercase text-[#E5D9C5]/70">
                {page.credit} · p. {String(page.pageNumber).padStart(2, '0')}
              </p>
            )}
          </div>
        </div>
        {gutterOverlay && <div className={`absolute inset-0 pointer-events-none ${gutterOverlay}`} />}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col paper-grain select-none ${pageBg} ${
        compact ? 'p-2.5' : 'p-5 sm:p-7 md:p-8'
      }`}
    >
      {renderRunningFolio(page.accentTone === 'ink')}

      {/* Layout 2: Editorial Introduction */}
      {page.layout === 'editorial-intro' && (
        <div className="flex-1 flex flex-col gap-5 min-h-0 overflow-hidden">
          <div>
            <h3
              className={`font-display font-medium leading-[1.08] ${
                compact ? 'text-[11px]' : 'text-2xl sm:text-[2rem]'
              }`}
            >
              {page.title}
            </h3>
            {!compact && page.subtitle && (
              <p className="mt-2 font-serif italic text-sm sm:text-[15px] text-[#625D53] leading-snug">
                {page.subtitle}
              </p>
            )}
            {!compact && page.author && (
              <p className="mt-3 text-[11px] uppercase tracking-[0.08em] text-[#947653] font-medium">
                {page.author}
              </p>
            )}
          </div>

          {!compact && (
            <div className="flex-1 min-h-0 space-y-3 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll pr-1.5 select-text">
              {page.body?.map((para, i) => (
                <p
                  key={i}
                  className={`font-serif text-[13px] sm:text-[14px] leading-[1.68] text-[#171613] ${
                    i === 0 ? 'editorial-dropcap' : ''
                  }`}
                >
                  {para}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Layout 3: Two-Page / Panoramic Photographic Spread */}
      {page.layout === 'photo-spread' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="relative flex-1 min-h-0 overflow-hidden rounded-sm bg-[#E5D9C5]">
            {page.imageUrl && (
              <img
                src={page.imageUrl}
                alt={page.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className={compact ? 'mt-1.5' : 'mt-4'}>
            <h3 className={`font-display font-medium leading-tight ${compact ? 'text-[10px]' : 'text-xl sm:text-2xl'}`}>
              {page.title}
            </h3>
            {!compact && page.subtitle && (
              <p className="mt-1 font-serif text-xs sm:text-sm text-[#625D53] leading-relaxed">
                {page.subtitle}
              </p>
            )}
            {!compact && page.caption && (
              <p className="mt-2 text-[11px] italic font-serif text-[#625D53]">
                {page.caption} {page.credit ? `— ${page.credit}` : ''}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Layout 5: Large Feature Headline with Supporting Art & Lead Copy */}
      {page.layout === 'feature-opener' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <h3
            className={`font-display font-medium leading-[1.06] ${
              compact ? 'text-[10px]' : 'text-[1.65rem] sm:text-[2.1rem]'
            }`}
          >
            {page.title}
          </h3>
          {!compact && page.subtitle && (
            <p className="mt-2 font-serif text-xs sm:text-sm text-[#625D53] leading-snug">
              {page.subtitle}
            </p>
          )}
          {page.imageUrl && (
            <div className={`relative overflow-hidden rounded-sm bg-[#E5D9C5] ${compact ? 'mt-1.5 flex-1' : 'mt-4 h-[44%] shrink-0'}`}>
              <img
                src={page.imageUrl}
                alt={page.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          {!compact && (
            <div className="mt-3 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll pr-1.5 select-text">
              {page.author && (
                <p className="text-[11px] font-medium text-[#947653] uppercase tracking-[0.06em] mb-1.5">
                  {page.author}
                </p>
              )}
              {page.body?.map((para, i) => (
                <p key={i} className="font-serif text-[13px] leading-[1.65] text-[#171613]">
                  {para}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Layout 6: Multi-Column Editorial Print Typesetting */}
      {page.layout === 'multi-column' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="pb-3 border-b border-[#D6CBB9]">
            <h3 className={`font-display font-medium leading-tight ${compact ? 'text-[10px]' : 'text-xl sm:text-2xl'}`}>
              {page.title}
            </h3>
            {!compact && page.author && (
              <p className="mt-1 text-[11px] text-[#625D53]">{page.author}</p>
            )}
          </div>
          {!compact && (
            <div className="mt-4 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll pr-1.5 select-text">
              <div className="columns-1 sm:columns-2 gap-5 space-y-3 text-[12.5px] sm:text-[13px] font-serif leading-[1.66] text-[#171613]">
                {page.body?.map((para, idx) => (
                  <p key={idx} className="break-inside-avoid">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Layout 7: Editorial Interview Layout */}
      {page.layout === 'interview' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-start gap-3 pb-3 border-b border-[#D6CBB9]">
            {page.imageUrl && !compact && (
              <img
                src={page.imageUrl}
                alt={page.title}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-sm object-cover shrink-0 border border-[#D6CBB9]"
              />
            )}
            <div className="min-w-0">
              <h3 className={`font-display font-medium leading-tight ${compact ? 'text-[10px]' : 'text-lg sm:text-xl'}`}>
                {page.title}
              </h3>
              {!compact && page.author && (
                <p className="mt-1 text-[11px] text-[#947653]">{page.author}</p>
              )}
            </div>
          </div>

          {!compact && (
            <div className="mt-3 flex-1 min-h-0 space-y-3 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll pr-1.5 select-text">
              {page.qa?.map((entry, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="font-sans text-[11.5px] font-semibold leading-snug text-[#171613]">
                    Q: {entry.q}
                  </p>
                  <p className="font-serif text-[12.5px] leading-[1.6] text-[#46423A]">
                    {entry.a}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Layout 8: Quote-Focused Monumental Typography Plate */}
      {page.layout === 'quote-page' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-3 sm:px-6">
          <div className="w-10 h-px bg-[#947653] mb-5" />
          <blockquote
            className={`font-display italic font-normal leading-[1.28] text-[#171613] ${
              compact ? 'text-[10px]' : 'text-2xl sm:text-[1.95rem]'
            }`}
          >
            {page.quote}
          </blockquote>
          {!compact && page.quoteAttribution && (
            <p className="mt-5 text-[11px] uppercase tracking-[0.12em] text-[#625D53]">
              {page.quoteAttribution}
            </p>
          )}
          <div className="w-10 h-px bg-[#947653] mt-5" />
        </div>
      )}

      {/* Layout 9: Architectural / Process Infographic Page */}
      {page.layout === 'infographic' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <h3 className={`font-display font-medium leading-tight ${compact ? 'text-[10px]' : 'text-xl sm:text-2xl'}`}>
            {page.title}
          </h3>
          {!compact && page.subtitle && (
            <p className="mt-1 text-xs text-[#625D53]">{page.subtitle}</p>
          )}

          {!compact && (
            <div className="mt-4 flex-1 min-h-0 flex flex-col justify-between gap-3 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll pr-1.5">
              {/* Minimalist Architectural Cross-Section SVG Diagram */}
              <svg
                viewBox="0 0 360 88"
                className="w-full h-[76px] border border-[#D6CBB9] bg-[#EDE5D5]/70 rounded-sm shrink-0"
                aria-hidden="true"
              >
                <line x1="20" y1="70" x2="340" y2="70" stroke="#171613" strokeWidth="1.2" />
                <rect x="38" y="24" width="66" height="46" fill="#D6CBB9" fillOpacity="0.6" stroke="#171613" strokeWidth="1" />
                <rect x="256" y="24" width="66" height="46" fill="#D6CBB9" fillOpacity="0.6" stroke="#171613" strokeWidth="1" />
                <line x1="26" y1="24" x2="118" y2="24" stroke="#171613" strokeWidth="2" />
                <line x1="242" y1="24" x2="334" y2="24" stroke="#171613" strokeWidth="2" />
                <path d="M 146 66 Q 180 34 214 66" fill="none" stroke="#947653" strokeWidth="1.5" strokeDasharray="3 3" />
                <path d="M 180 62 L 180 14 M 174 20 L 180 14 L 186 20" fill="none" stroke="#947653" strokeWidth="1.4" />
              </svg>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {page.steps?.map((step) => (
                  <div key={step.index} className="p-2.5 border border-[#D6CBB9] rounded-sm bg-[#FAF7F0]/70">
                    <span className="text-[10px] font-semibold tracking-[0.1em] text-[#947653] tabular-nums">
                      {step.index}
                    </span>
                    <div className="mt-0.5 text-xs font-semibold text-[#171613]">{step.title}</div>
                    <p className="mt-1 text-[11px] leading-snug text-[#625D53]">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Layout 10: Statistics & Data Visualization Page */}
      {page.layout === 'data-viz' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <h3 className={`font-display font-medium leading-tight ${compact ? 'text-[10px]' : 'text-xl sm:text-2xl'}`}>
            {page.title}
          </h3>
          {!compact && page.subtitle && (
            <p className="mt-1 text-xs text-[#625D53]">{page.subtitle}</p>
          )}
          {!compact && (
            <div className="mt-5 flex-1 min-h-0 space-y-4 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll pr-1.5">
              {page.stats?.map((st) => (
                <div key={st.label} className="pb-3 border-b border-[#D6CBB9]/80 last:border-b-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#171613]">{st.label}</span>
                    <span className="font-display text-base font-semibold text-[#947653] tabular-nums">
                      {st.displayValue}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 bg-[#E5D9C5] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#171613] rounded-full"
                      style={{ width: `${Math.max(10, Math.min(100, st.value))}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-[#625D53]">{st.note}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Layout 11: Photo Essay Contact-Sheet Gallery */}
      {page.layout === 'photo-essay' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <h3 className={`font-display font-medium leading-tight ${compact ? 'text-[10px]' : 'text-xl sm:text-2xl'}`}>
            {page.title}
          </h3>
          {!compact && page.subtitle && (
            <p className="mt-1 text-xs text-[#625D53]">{page.subtitle}</p>
          )}
          <div className={`mt-3 grid grid-cols-2 gap-2.5 flex-1 min-h-0 ${compact ? '' : 'mt-4'}`}>
            {page.secondaryImages?.map((img, i) => (
              <figure
                key={i}
                className={`flex flex-col min-h-0 ${i === 0 ? 'col-span-2 h-[52%]' : 'h-full'}`}
              >
                <div className="flex-1 min-h-0 overflow-hidden rounded-sm bg-[#E5D9C5]">
                  <img
                    src={img.url}
                    alt={img.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                {!compact && (
                  <figcaption className="mt-1 text-[10px] font-serif italic text-[#625D53] truncate">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* Layout 12: Closing Edition Colophon */}
      {page.layout === 'closing' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#947653]">End of Issue</p>
          <h3
            className={`mt-3 font-display font-semibold tracking-[0.06em] ${
              compact ? 'text-xs' : 'text-3xl sm:text-4xl'
            }`}
          >
            {page.title}
          </h3>
          {!compact && page.subtitle && (
            <p className="mt-2 text-xs text-[#625D53]">{page.subtitle}</p>
          )}
          {!compact && (
            <div className="mt-6 max-w-[36ch] space-y-3 font-serif text-xs sm:text-[13px] leading-relaxed text-[#4B463E]">
              {page.body?.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          )}
          {!compact && (
            <p className="mt-6 text-[10px] tracking-[0.12em] uppercase text-[#625D53]">
              {magazine.issn}
            </p>
          )}
        </div>
      )}

      {renderFooterFolio(page.accentTone === 'ink')}

      {/* Subtle spine gutter shadow for double-page spread realism */}
      {gutterOverlay && <div className={`absolute inset-0 pointer-events-none ${gutterOverlay}`} />}
    </div>
  );
};
