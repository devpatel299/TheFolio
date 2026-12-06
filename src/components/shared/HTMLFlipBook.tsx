import React, {
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import {
  PageFlip,
  type FlipEvent,
  type FlipOrientation,
  type FlipSetting,
  type FlippingState,
} from 'page-flip';

export interface HTMLFlipBookHandle {
  pageFlip: () => PageFlip | null;
}

export interface HTMLFlipBookProps extends FlipSetting {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  onFlip?: (e: FlipEvent<number>) => void;
  onChangeOrientation?: (e: FlipEvent<FlipOrientation>) => void;
  onChangeState?: (e: FlipEvent<FlippingState>) => void;
  onInit?: (e: FlipEvent<{ page: number; mode: FlipOrientation }>) => void;
  onUpdate?: (e: FlipEvent<{ page: number; mode: FlipOrientation }>) => void;
}

/**
 * React 19-safe HTMLFlipBook wrapper around StPageFlip (`page-flip`),
 * providing realistic diagonal corner-peel, curved paper fold physics,
 * hardcover front/back covers, dynamic cast shadows, and clean unmount restoration.
 */
export const HTMLFlipBook = React.memo(
  React.forwardRef<HTMLFlipBookHandle, HTMLFlipBookProps>(function HTMLFlipBook(props, ref) {
    const {
      className = '',
      style,
      children,
      onFlip,
      onChangeOrientation,
      onChangeState,
      onInit,
      onUpdate,
      width,
      height,
      size = 'fixed',
      minWidth = 220,
      maxWidth = 1000,
      minHeight = 300,
      maxHeight = 1400,
      drawShadow = true,
      flippingTime = 760,
      usePortrait = true,
      startZIndex = 0,
      autoSize = true,
      maxShadowOpacity = 0.55,
      showCover = true,
      mobileScrollSupport = true,
      clickEventForward = true,
      useMouseEvents = true,
      swipeDistance = 30,
      showPageCorners = true,
      disableFlipByClick = false,
      startPage = 0,
    } = props;

    const hostRef = useRef<HTMLDivElement | null>(null);
    const pageFlipRef = useRef<PageFlip | null>(null);

    // Keep event callbacks in refs so updating React state never tears down StPageFlip
    const callbacksRef = useRef({
      onFlip,
      onChangeOrientation,
      onChangeState,
      onInit,
      onUpdate,
    });
    callbacksRef.current = {
      onFlip,
      onChangeOrientation,
      onChangeState,
      onInit,
      onUpdate,
    };

    useImperativeHandle(
      ref,
      () => ({
        pageFlip: () => pageFlipRef.current,
      }),
      []
    );

    const childCount = React.Children.count(children);

    useEffect(() => {
      const host = hostRef.current;
      if (!host || childCount === 0) return;

      const pageElements = Array.from(host.children).filter(
        (el): el is HTMLElement => el instanceof HTMLElement
      );
      if (pageElements.length === 0) return;

      const flip = new PageFlip(host, {
        width,
        height,
        size,
        minWidth,
        maxWidth,
        minHeight,
        maxHeight,
        drawShadow,
        flippingTime,
        usePortrait,
        startZIndex,
        autoSize,
        maxShadowOpacity,
        showCover,
        mobileScrollSupport,
        clickEventForward,
        useMouseEvents,
        swipeDistance,
        showPageCorners,
        disableFlipByClick,
        startPage,
      });

      flip.on('flip', (e) => callbacksRef.current.onFlip?.(e as FlipEvent<number>));
      flip.on('changeOrientation', (e) =>
        callbacksRef.current.onChangeOrientation?.(e as FlipEvent<FlipOrientation>)
      );
      flip.on('changeState', (e) =>
        callbacksRef.current.onChangeState?.(e as FlipEvent<FlippingState>)
      );
      flip.on('init', (e) =>
        callbacksRef.current.onInit?.(e as FlipEvent<{ page: number; mode: FlipOrientation }>)
      );
      flip.on('update', (e) =>
        callbacksRef.current.onUpdate?.(e as FlipEvent<{ page: number; mode: FlipOrientation }>)
      );

      flip.loadFromHTML(pageElements);
      pageFlipRef.current = flip;

      return () => {
        pageFlipRef.current = null;
        flip.off('flip');
        flip.off('changeOrientation');
        flip.off('changeState');
        flip.off('init');
        flip.off('update');

        // Neutralize the internal rAF loop draw step on teardown
        try {
          const render = flip.getRender();
          if (render) {
            render.drawFrame = () => {};
          }
        } catch {
          // ignore if render was not yet created
        }

        // Restore React-owned page nodes back into host before removing StPageFlip wrappers
        // so React 19 unmounts cleanly without NotFoundError on removeChild
        try {
          flip.clear();
          for (const el of pageElements) {
            el.classList.remove('stf__item', '--soft', '--hard', '--left', '--right', '--simple');
            el.removeAttribute('style');
          }
          flip.getUI().destroy();
        } catch {
          // safe fallback cleanup
        }

        host.classList.remove('stf__parent');
        host.style.minWidth = '';
        host.style.minHeight = '';
        host.style.maxWidth = '';
        host.style.width = '';
        host.style.display = '';
      };
      // Re-initialize only when book dimensions, orientation mode, or page count changes
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      width,
      height,
      size,
      usePortrait,
      showCover,
      flippingTime,
      drawShadow,
      maxShadowOpacity,
      useMouseEvents,
      showPageCorners,
      disableFlipByClick,
      childCount,
    ]);

    return (
      <div ref={hostRef} className={className} style={style}>
        {children}
      </div>
    );
  })
);
