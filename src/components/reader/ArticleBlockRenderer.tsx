import React from 'react';
import type { ArticleBlock } from '../../types/editorial';
import { EditorialImage } from '../shared/EditorialImage';

interface ArticleBlockRendererProps {
  block: ArticleBlock;
  index: number;
  isFirstParagraph: boolean;
  isNight: boolean;
  fontClass: string;
  lineHeightClass: string;
  fontSizePx: number;
}

export const ArticleBlockRenderer: React.FC<ArticleBlockRendererProps> = ({
  block,
  isFirstParagraph,
  isNight,
  fontClass,
  lineHeightClass,
  fontSizePx,
}) => {
  const mutedClass = isNight ? 'text-[#A8A095]' : 'text-[#625D53]';
  const borderClass = isNight ? 'border-[#2E2A25]' : 'border-[#D6CBB9]';
  const cardBg = isNight ? 'bg-[#1F1D19]' : 'bg-[#EDE5D5]/75';
  const accentText = isNight ? 'text-[#C2A077]' : 'text-[#947653]';

  switch (block.type) {
    case 'paragraph':
      return (
        <p
          style={{ fontSize: `${fontSizePx}px` }}
          className={`${fontClass} ${lineHeightClass} ${
            isFirstParagraph ? 'editorial-dropcap' : ''
          }`}
        >
          {block.text}
        </p>
      );

    case 'subheading':
      return (
        <h2 className="pt-4 font-display text-[1.55rem] sm:text-[1.85rem] leading-[1.18] font-medium tracking-[-0.015em]">
          {block.text}
        </h2>
      );

    case 'pullquote':
      return (
        <figure className={`my-8 py-7 border-y ${borderClass} text-center px-2 sm:px-6`}>
          <blockquote className="font-display italic text-[1.45rem] sm:text-[1.75rem] leading-[1.32] font-normal">
            {block.text}
          </blockquote>
          {block.attribution && (
            <figcaption className={`mt-3 text-xs tracking-[0.04em] ${mutedClass}`}>
              — {block.attribution}
            </figcaption>
          )}
        </figure>
      );

    case 'image':
      return (
        <figure className="my-8">
          <EditorialImage
            src={block.imageUrl}
            alt={block.caption || 'Editorial figure'}
            aspectClass="aspect-[16/10]"
            className="rounded-md"
          />
          {(block.caption || block.credit) && (
            <figcaption className={`mt-2.5 text-xs font-serif italic leading-relaxed ${mutedClass}`}>
              {block.figureNumber && <span className="not-italic font-medium mr-1.5">{block.figureNumber} —</span>}
              {block.caption}
              {block.credit && <span className="not-italic ml-1.5 opacity-80">({block.credit})</span>}
            </figcaption>
          )}
        </figure>
      );

    case 'interview-qa':
      return (
        <div className={`my-6 py-5 border-t ${borderClass} space-y-3`}>
          <p className="font-sans text-sm sm:text-[15px] font-semibold leading-relaxed">
            <span className={`uppercase tracking-[0.08em] text-[11px] mr-2 ${accentText}`}>
              Question
            </span>
            {block.question}
          </p>
          <p
            style={{ fontSize: `${fontSizePx}px` }}
            className={`${fontClass} ${lineHeightClass}`}
          >
            {block.speaker && (
              <span className={`font-sans text-xs uppercase tracking-[0.08em] font-semibold mr-2 ${mutedClass}`}>
                {block.speaker}:
              </span>
            )}
            {block.answer}
          </p>
        </div>
      );

    case 'takeaways':
      return (
        <aside className={`my-7 p-5 sm:p-6 rounded-lg border ${borderClass} ${cardBg}`}>
          {block.chartTitle && (
            <h3 className={`text-xs font-semibold uppercase tracking-[0.1em] mb-4 ${accentText}`}>
              {block.chartTitle}
            </h3>
          )}
          <dl className={`divide-y ${borderClass}`}>
            {block.items?.map((item) => (
              <div key={item.label} className="py-3 first:pt-0 last:pb-0">
                <dt className="text-sm font-semibold">{item.label}</dt>
                <dd className={`mt-1 text-sm leading-relaxed ${mutedClass}`}>{item.detail}</dd>
              </div>
            ))}
          </dl>
        </aside>
      );

    case 'timeline':
      return (
        <aside className={`my-7 p-5 sm:p-6 rounded-lg border ${borderClass} ${cardBg}`}>
          {block.chartTitle && (
            <h3 className={`text-xs font-semibold uppercase tracking-[0.1em] mb-4 ${accentText}`}>
              {block.chartTitle}
            </h3>
          )}
          <ol className={`divide-y ${borderClass}`}>
            {block.items?.map((item) => (
              <li key={item.label} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:gap-5">
                <span className={`text-xs font-semibold tabular-nums shrink-0 sm:w-24 ${accentText}`}>
                  {item.label}
                </span>
                <span className="text-sm leading-relaxed mt-1 sm:mt-0">{item.detail}</span>
              </li>
            ))}
          </ol>
        </aside>
      );

    case 'chart': {
      const maxVal = Math.max(...(block.items?.map((i) => i.value ?? 0) ?? [100]), 1);
      return (
        <figure className={`my-8 p-5 sm:p-6 rounded-lg border ${borderClass} ${cardBg}`}>
          {block.chartTitle && (
            <div className="font-display text-lg font-medium">{block.chartTitle}</div>
          )}
          {block.chartSubtitle && (
            <p className={`text-xs mt-1 ${mutedClass}`}>{block.chartSubtitle}</p>
          )}
          <div className="mt-5 space-y-4">
            {block.items?.map((item) => {
              const pct = Math.max(8, Math.round(((item.value ?? 0) / maxVal) * 100));
              return (
                <div key={item.label}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className={`text-xs font-semibold tabular-nums ${accentText}`}>
                      {item.value} {item.unit}
                    </span>
                  </div>
                  <div className={`mt-1.5 h-2 rounded-full overflow-hidden ${isNight ? 'bg-[#2C2924]' : 'bg-[#D6CBB9]/60'}`}>
                    <div
                      className={`h-full rounded-full ${isNight ? 'bg-[#C2A077]' : 'bg-[#171613]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className={`mt-1 text-xs ${mutedClass}`}>{item.detail}</p>
                </div>
              );
            })}
          </div>
        </figure>
      );
    }

    default:
      return null;
  }
};
