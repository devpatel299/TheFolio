import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { HTMLFlipBook, type HTMLFlipBookHandle } from '../shared/HTMLFlipBook';
import { ArticleBlockRenderer } from './ArticleBlockRenderer';
import { formatEditorialDate } from '../../utils/editorialLogic';
import type { Article, ReaderSettings } from '../../types/editorial';

interface FullScreenArticleBookProps {
  article: Article;
  readerSettings: ReaderSettings;
  initialBookPage: number;
  onPageChange: (pageIndex: number, totalPages: number) => void;
  onExit: () => void;
}

type BookSheet =
  | { kind: 'cover' }
  | { kind: 'content'; blocks: Article['body']; startBlockIndex: number; folioNumber: number }
  | { kind: 'flyleaf'; folioNumber: number }
  | { kind: 'colophon' };

const BOOK_PAPER_THEMES = {
  paper: {
    pageBg: 'bg-[#F5F0E6]',
    coverBg: 'bg-[#E9DFCD]',
    text: 'text-[#171613]',
    muted: 'text-[#625D53]',
    border: 'border-[#D6CBB9]',
    isNight: false,
  },
  ivory: {
    pageBg: 'bg-[#FAF7F0]',
    coverBg: 'bg-[#EFE8DB]',
    text: 'text-[#171613]',
    muted: 'text-[#5C574E]',
    border: 'border-[#DFD6C7]',
    isNight: false,
  },
  night: {
    pageBg: 'bg-[#1A1815]',
    coverBg: 'bg-[#141311]',
    text: 'text-[#EFECE6]',
    muted: 'text-[#A49D91]',
    border: 'border-[#2E2A24]',
    isNight: true,
  },
} as const;

export const FullScreenArticleBook: React.FC<FullScreenArticleBookProps> = ({
  article,
  readerSettings,
  initialBookPage,
  onPageChange,
  onExit,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const flipBookRef = useRef<HTMLFlipBookHandle | null>(null);
  const lastWheelRef = useRef<number>(0);

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 820,
  }));

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewport((prev) =>
          Math.abs(prev.w - rect.width) > 10 || Math.abs(prev.h - rect.height) > 10
            ? { w: Math.round(rect.width), h: Math.round(rect.height) }
            : prev
        );
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isSpread = viewport.w >= 820;

  // Compute crisp 3:4 real-book page dimensions that fill the viewport cleanly
  const pageDims = useMemo(() => {
    const ratio = 0.74;
    const padX = isSpread ? 56 : 24;
    const padY = 44;
    const availW = Math.max(260, viewport.w - padX);
    const availH = Math.max(360, viewport.h - padY);

    if (isSpread) {
      const maxPageW = Math.min(540, availW / 2, availH * ratio);
      const width = Math.max(250, Math.floor(maxPageW));
      const height = Math.floor(width / ratio);
      return { width, height };
    }
    const maxPageW = Math.min(540, availW, availH * ratio);
    const width = Math.max(260, Math.floor(maxPageW));
    const height = Math.floor(width / ratio);
    return { width, height };
  }, [viewport.w, viewport.h, isSpread]);

  const bookFontSizePx = Math.min(18, Math.max(13, readerSettings.fontSize - 2));
  const lineHeightFactor =
    readerSettings.lineSpacing === 'compact'
      ? 1.52
      : readerSettings.lineSpacing === 'airy'
        ? 1.86
        : 1.7;

  // Build authentic physical book sheets: Hard Cover -> Content Pages -> Optional Flyleaf -> Hard Back Colophon
  // Height-aware pagination prevents clipped charts/quotes and avoids orphaned headings at the bottom of a page.
  const sheets = useMemo<BookSheet[]>(() => {
    const padX = isSpread ? 88 : 48;
    const contentWidth = Math.max(210, pageDims.width - padX);
    // Reserve vertical space for running head, bottom folio, and generous editorial margins
    const usableHeight = Math.max(250, pageDims.height - (isSpread ? 156 : 132));
    const charsPerLine = Math.max(28, Math.floor(contentWidth / (bookFontSizePx * 0.52)));
    const linePx = bookFontSizePx * lineHeightFactor;

    const estimateBlockHeight = (block: Article['body'][number]): number => {
      switch (block.type) {
        case 'subheading': {
          const lines = Math.max(1, Math.ceil((block.text?.length ?? 20) / Math.max(16, charsPerLine * 0.58)));
          return lines * 32 + 34;
        }
        case 'paragraph': {
          const len = block.text?.length ?? 120;
          const lines = Math.max(2, Math.ceil(len / charsPerLine));
          return lines * linePx + 22;
        }
        case 'pullquote': {
          const lines = Math.max(2, Math.ceil((block.text?.length ?? 90) / Math.max(18, charsPerLine * 0.62)));
          return lines * 30 + 116;
        }
        case 'chart': {
          const rows = block.items?.length ?? 3;
          return 130 + rows * 56;
        }
        case 'image':
          return Math.min(290, Math.round(contentWidth * 0.66) + 64);
        case 'interview-qa': {
          const qLines = Math.max(1, Math.ceil((block.question?.length ?? 60) / (charsPerLine * 0.85)));
          const aLines = Math.max(2, Math.ceil((block.answer?.length ?? 140) / charsPerLine));
          return qLines * 24 + aLines * linePx + 42;
        }
        case 'timeline': {
          const items = block.items ?? [];
          const totalLines = items.reduce(
            (sum, item) => sum + Math.max(1, Math.ceil((item.label.length + item.detail.length) / charsPerLine)),
            0
          );
          return totalLines * linePx + items.length * 16 + 44;
        }
        case 'takeaways': {
          const items = block.items ?? [];
          const totalLines = items.reduce(
            (sum, item) => sum + Math.max(1, Math.ceil((item.label.length + item.detail.length) / (charsPerLine * 0.9))),
            0
          );
          return 72 + totalLines * linePx + items.length * 14;
        }
        default:
          return 110;
      }
    };

    const chunks: Article['body'][] = [];
    let current: Article['body'] = [];
    let usedHeight = 0;

    for (let i = 0; i < article.body.length; i++) {
      const block = article.body[i];
      const est = estimateBlockHeight(block);
      const nextBlock = article.body[i + 1];

      // Never orphan a section subheading at the bottom of a page without room for its following block
      const effectiveNeed =
        block.type === 'subheading' && nextBlock
          ? est + Math.min(150, estimateBlockHeight(nextBlock))
          : est;

      if (current.length > 0 && usedHeight + effectiveNeed > usableHeight) {
        chunks.push(current);
        current = [block];
        usedHeight = est;
      } else {
        current.push(block);
        usedHeight += est;
      }
    }
    if (current.length > 0) {
      chunks.push(current);
    }

    const list: BookSheet[] = [{ kind: 'cover' }];
    let blockCursor = 0;
    chunks.forEach((blocks, idx) => {
      list.push({
        kind: 'content',
        blocks,
        startBlockIndex: blockCursor,
        folioNumber: idx + 2,
      });
      blockCursor += blocks.length;
    });
    // Ensure even total pages (cover + interiors + optional flyleaf + back colophon)
    if ((list.length + 1) % 2 !== 0) {
      list.push({ kind: 'flyleaf', folioNumber: list.length + 1 });
    }
    list.push({ kind: 'colophon' });
    return list;
  }, [article.body, pageDims.width, pageDims.height, isSpread, bookFontSizePx, lineHeightFactor]);

  const safeStartPage = Math.max(0, Math.min(sheets.length - 1, initialBookPage));
  const theme = BOOK_PAPER_THEMES[readerSettings.readerTheme];
  const fontClass = readerSettings.fontFamily === 'serif' ? 'font-serif' : 'font-sans';
  const lineHeightClass =
    readerSettings.lineSpacing === 'compact'
      ? 'leading-[1.52]'
      : readerSettings.lineSpacing === 'airy'
        ? 'leading-[1.86]'
        : 'leading-[1.7]';
  const firstParagraphIdx = article.body.findIndex((b) => b.type === 'paragraph');

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const handleExit = useCallback(() => {
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onExit();
  }, [onExit]);

  // Keyboard navigation: Left/Right flip pages, Escape exits back to scroll reader
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleExit();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        flipBookRef.current?.pageFlip()?.flipNext('bottom');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        flipBookRef.current?.pageFlip()?.flipPrev('bottom');
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleExit]);

  // Smart wheel flipping (respects inner vertical scroll first)
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const primaryDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(primaryDelta) < 24) return;

    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
      let node = e.target as HTMLElement | null;
      while (node && node !== stageRef.current) {
        if (node.scrollHeight > node.clientHeight + 2) {
          const style = window.getComputedStyle(node);
          if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
            const down = e.deltaY > 0;
            const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 2;
            const atTop = node.scrollTop <= 2;
            if ((down && !atBottom) || (!down && !atTop)) return;
            break;
          }
        }
        node = node.parentElement;
      }
    }

    const now = performance.now();
    if (now - lastWheelRef.current < 480) return;
    lastWheelRef.current = now;
    if (primaryDelta > 0) {
      flipBookRef.current?.pageFlip()?.flipNext('bottom');
    } else {
      flipBookRef.current?.pageFlip()?.flipPrev('bottom');
    }
  };

  const handleFlip = useCallback(
    (e: { data: number }) => {
      onPageChange(e.data, sheets.length);
    },
    [onPageChange, sheets.length]
  );

  return (
    <div
      ref={stageRef}
      onWheel={handleWheel}
      role="dialog"
      aria-modal="true"
      aria-label={`Full-screen book mode: ${article.headline}`}
      className="fixed inset-0 h-[100dvh] w-screen z-[60] bg-[#161411] flex items-center justify-center overflow-hidden select-none"
    >
      {/* Single minimal Exit button at top-right — nothing else */}
      <button
        type="button"
        onClick={handleExit}
        aria-label="Exit book mode"
        className="fixed top-4 right-4 z-[70] h-10 px-4 rounded-full bg-[#24211D]/90 hover:bg-[#34302A] text-[#F5F0E6] border border-[#F5F0E6]/15 shadow-lg backdrop-blur-sm text-xs font-medium tracking-[0.04em] flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <span>Exit</span>
        <X className="w-4 h-4" aria-hidden="true" />
      </button>

      {/* Pure Full-Screen StPageFlip Physical Book */}
      <div
        style={{
          width: isSpread ? pageDims.width * 2 : pageDims.width,
          height: pageDims.height,
        }}
        className="shrink-0"
      >
        <HTMLFlipBook
          key={`fs-article-book-${article.id}-${isSpread ? 'spread' : 'single'}-${pageDims.width}`}
          ref={flipBookRef}
          width={pageDims.width}
          height={pageDims.height}
          size="fixed"
          minWidth={240}
          maxWidth={600}
          minHeight={320}
          maxHeight={820}
          drawShadow={true}
          maxShadowOpacity={0.6}
          flippingTime={prefersReducedMotion ? 120 : 780}
          usePortrait={!isSpread}
          showCover={true}
          autoSize={true}
          mobileScrollSupport={true}
          clickEventForward={true}
          useMouseEvents={true}
          showPageCorners={true}
          disableFlipByClick={false}
          swipeDistance={28}
          startPage={safeStartPage}
          onFlip={handleFlip}
          className="folio-flipbook"
        >
          {sheets.map((sheet, idx) => {
            const isHard = sheet.kind === 'cover' || sheet.kind === 'colophon';
            const gutterClass =
              !isSpread || isHard
                ? ''
                : idx % 2 === 1
                  ? 'magazine-gutter-left'
                  : 'magazine-gutter-right';

            if (sheet.kind === 'cover') {
              return (
                <div
                  key="cover"
                  data-density="hard"
                  className={`relative w-full h-full overflow-hidden ${theme.coverBg} ${theme.text} paper-grain border ${theme.border}`}
                >
                  <div className="w-full h-full flex flex-col justify-between p-7 sm:p-10">
                    <div className={`flex items-center justify-between text-[10px] uppercase tracking-[0.14em] ${theme.muted} pb-3 border-b ${theme.border} shrink-0`}>
                      <span>The Folio Edition</span>
                      <span>{article.category}</span>
                    </div>

                    <div className="my-auto py-4 space-y-4">
                      {article.heroImage && (
                        <div className="w-full aspect-[16/10] overflow-hidden rounded-sm border border-black/10">
                          <img
                            src={article.heroImage}
                            alt={article.heroCaption || article.headline}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <h1 className="font-display text-2xl sm:text-[1.95rem] leading-[1.08] font-medium tracking-[-0.02em]">
                        {article.headline}
                      </h1>
                      <p className={`font-serif text-xs sm:text-sm leading-relaxed ${theme.muted} line-clamp-3`}>
                        {article.subtitle}
                      </p>
                    </div>

                    <div className={`pt-3 border-t ${theme.border} flex items-center justify-between text-[11px] ${theme.muted} shrink-0`}>
                      <span className="font-medium text-current">{article.author.name}</span>
                      <span>{formatEditorialDate(article.publishedAt)}</span>
                    </div>
                  </div>
                </div>
              );
            }

            if (sheet.kind === 'flyleaf') {
              return (
                <div
                  key="flyleaf"
                  data-density="soft"
                  className={`relative w-full h-full overflow-hidden ${theme.pageBg} ${theme.text} paper-grain`}
                >
                  <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-8 h-px bg-[#947653] mb-5" />
                    <p className={`font-display italic text-lg sm:text-xl leading-relaxed max-w-[26ch] ${theme.muted}`}>
                      “{article.subtitle}”
                    </p>
                    <p className={`mt-4 text-[10px] uppercase tracking-[0.14em] ${theme.muted}`}>
                      {article.author.name} · {article.publicationName}
                    </p>
                    <div className="w-8 h-px bg-[#947653] mt-5" />
                    <span className={`absolute bottom-6 text-[10px] tabular-nums ${theme.muted}`}>
                      {sheet.folioNumber}
                    </span>
                  </div>
                  {gutterClass && <div className={`absolute inset-0 pointer-events-none ${gutterClass}`} />}
                </div>
              );
            }

            if (sheet.kind === 'colophon') {
              return (
                <div
                  key="colophon"
                  data-density="hard"
                  className={`relative w-full h-full overflow-hidden ${theme.coverBg} ${theme.text} paper-grain border ${theme.border}`}
                >
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 sm:p-10">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#947653]">
                      End of Dispatch
                    </p>
                    <h2 className="mt-3 font-display text-2xl sm:text-3xl font-medium">
                      The Folio
                    </h2>
                    <p className="mt-5 font-serif text-sm font-medium">
                      {article.author.name} · {article.author.location}
                    </p>
                    <p className={`mt-2 text-xs leading-relaxed max-w-[34ch] ${theme.muted}`}>
                      {article.author.bio}
                    </p>
                    <div className={`mt-6 pt-4 border-t ${theme.border} text-[11px] ${theme.muted}`}>
                      {article.sourceAttribution}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={`sheet-${sheet.folioNumber}`}
                data-density="soft"
                className={`relative w-full h-full overflow-hidden ${theme.pageBg} ${theme.text} paper-grain`}
              >
                <div className="w-full h-full flex flex-col p-6 sm:p-8">
                  <div
                    className={`flex items-center justify-between text-[9px] sm:text-[10px] uppercase tracking-[0.12em] pb-2 mb-4 border-b ${theme.border} ${theme.muted} shrink-0`}
                  >
                    <span className="truncate max-w-[70%]">{article.headline}</span>
                    <span>{article.category}</span>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll space-y-4 pr-1.5 select-text">
                    {sheet.blocks.map((block, localIdx) => {
                      const globalIdx = sheet.startBlockIndex + localIdx;
                      return (
                        <ArticleBlockRenderer
                          key={globalIdx}
                          block={block}
                          index={globalIdx}
                          isFirstParagraph={globalIdx === firstParagraphIdx}
                          isNight={theme.isNight}
                          fontClass={fontClass}
                          lineHeightClass={lineHeightClass}
                          fontSizePx={bookFontSizePx}
                        />
                      );
                    })}
                  </div>

                  <div
                    className={`mt-auto pt-3 flex items-center justify-between text-[10px] ${theme.muted} shrink-0`}
                  >
                    <span>{article.publicationName}</span>
                    <span className="tabular-nums font-medium">
                      p. {String(sheet.folioNumber).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                {gutterClass && <div className={`absolute inset-0 pointer-events-none ${gutterClass}`} />}
              </div>
            );
          })}
        </HTMLFlipBook>
      </div>
    </div>
  );
};
