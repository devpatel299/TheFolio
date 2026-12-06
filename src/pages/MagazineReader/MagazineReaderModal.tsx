import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { useEditorial } from '../../context/EditorialContext';
import { MagazinePageRenderer } from '../../components/magazines/MagazinePageRenderer';
import { HTMLFlipBook, type HTMLFlipBookHandle } from '../../components/shared/HTMLFlipBook';
import type { MagazineIssue } from '../../types/editorial';

interface MagazineReaderModalProps {
  magazine: MagazineIssue;
  initialPage: number;
}

/**
 * Pure full-screen real-book Magazine Reader powered by StPageFlip.
 * Displays ONLY the physical flipbook across the full viewport and a single Exit button at top-right.
 */
export const MagazineReaderModal: React.FC<MagazineReaderModalProps> = ({
  magazine,
  initialPage,
}) => {
  const { closeMagazine, saveMagazineProgress } = useEditorial();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const flipBookRef = useRef<HTMLFlipBookHandle | null>(null);
  const lastWheelTurnRef = useRef<number>(0);

  const [currentPage, setCurrentPage] = useState<number>(
    Math.max(1, Math.min(magazine.pageCount, initialPage))
  );
  const [isFlipping, setIsFlipping] = useState<boolean>(false);

  const [stageBounds, setStageBounds] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 820,
  }));

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageBounds((prev) =>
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

  const isSpread = stageBounds.w >= 820;

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Maximize crisp 3:4 magazine book proportions inside full-screen viewport
  const pageDims = useMemo(() => {
    const ratio = 0.75;
    const padX = isSpread ? 56 : 24;
    const padY = 44;
    const availW = Math.max(260, stageBounds.w - padX);
    const availH = Math.max(360, stageBounds.h - padY);

    if (isSpread) {
      const maxPageW = Math.min(560, availW / 2, availH * ratio);
      const width = Math.max(250, Math.floor(maxPageW));
      const height = Math.floor(width / ratio);
      return { width, height };
    }
    const maxPageW = Math.min(540, availW, availH * ratio);
    const width = Math.max(260, Math.floor(maxPageW));
    const height = Math.floor(width / ratio);
    return { width, height };
  }, [stageBounds.w, stageBounds.h, isSpread]);

  // Persist magazine reading progress whenever page turns
  useEffect(() => {
    saveMagazineProgress(magazine.id, currentPage, magazine.pageCount);
  }, [magazine.id, magazine.pageCount, currentPage, saveMagazineProgress]);

  const handleExit = useCallback(() => {
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    closeMagazine();
  }, [closeMagazine]);

  // Keyboard shortcuts: Left/Right flip pages, Escape exits
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleExit();
      } else if (e.key === 'ArrowRight') {
        flipBookRef.current?.pageFlip()?.flipNext('bottom');
      } else if (e.key === 'ArrowLeft') {
        flipBookRef.current?.pageFlip()?.flipPrev('bottom');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleExit]);

  // Smart wheel handler: scrolls overflowing magazine page text first; flips pages otherwise
  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (isFlipping) return;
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
    if (now - lastWheelTurnRef.current < 480) return;
    lastWheelTurnRef.current = now;
    if (primaryDelta > 0) {
      flipBookRef.current?.pageFlip()?.flipNext('bottom');
    } else {
      flipBookRef.current?.pageFlip()?.flipPrev('bottom');
    }
  };

  const handleFlip = useCallback((e: { data: number }) => {
    setCurrentPage(e.data + 1);
  }, []);

  const handleStateChange = useCallback((e: { data: string }) => {
    setIsFlipping(e.data === 'flipping');
  }, []);

  return (
    <motion.div
      ref={stageRef}
      onWheel={handleStageWheel}
      role="dialog"
      aria-modal="true"
      aria-label={`Magazine Reader: ${magazine.publication} ${magazine.issueNumber}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="fixed inset-0 h-[100dvh] w-screen z-50 bg-[#161411] flex items-center justify-center overflow-hidden select-none"
    >
      {/* Single minimal Exit button at top-right — nothing else */}
      <button
        type="button"
        onClick={handleExit}
        aria-label="Exit magazine reader"
        className="fixed top-4 right-4 z-[60] h-10 px-4 rounded-full bg-[#24211D]/90 hover:bg-[#34302A] text-[#F5F0E6] border border-[#F5F0E6]/15 shadow-lg backdrop-blur-sm text-xs font-medium tracking-[0.04em] flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <span>Exit</span>
        <X className="w-4 h-4" aria-hidden="true" />
      </button>

      {/* Authentic Full-Screen StPageFlip Physical Magazine */}
      <div
        style={{
          width: isSpread ? pageDims.width * 2 : pageDims.width,
          height: pageDims.height,
        }}
        className="shrink-0"
      >
        <HTMLFlipBook
          key={`${magazine.id}-${isSpread ? 'spread' : 'single'}-${pageDims.width}`}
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
          startPage={currentPage - 1}
          onFlip={handleFlip}
          onChangeState={handleStateChange}
          className="folio-flipbook"
        >
          {magazine.pages.map((pg, idx) => {
            const isHardCover = idx === 0 || idx === magazine.pages.length - 1;
            const pageSide: 'left' | 'right' | 'single' = !isSpread
              ? 'single'
              : isHardCover
                ? 'single'
                : pg.pageNumber % 2 === 0
                  ? 'left'
                  : 'right';

            return (
              <div
                key={pg.pageNumber}
                data-density={isHardCover ? 'hard' : 'soft'}
                className="w-full h-full overflow-hidden bg-[#F5F0E6]"
              >
                <MagazinePageRenderer magazine={magazine} page={pg} side={pageSide} />
              </div>
            );
          })}
        </HTMLFlipBook>
      </div>
    </motion.div>
  );
};
