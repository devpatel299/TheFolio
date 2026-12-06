declare module 'page-flip' {
  export type FlipCorner = 'top' | 'bottom';
  export type FlipOrientation = 'portrait' | 'landscape';
  export type FlippingState = 'user_fold' | 'fold_corner' | 'flipping' | 'read';
  export type FlipSizeType = 'fixed' | 'stretch';

  export interface FlipSetting {
    startPage?: number;
    size?: FlipSizeType;
    width: number;
    height: number;
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    swipeDistance?: number;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
  }

  export interface PageRect {
    left: number;
    top: number;
    width: number;
    height: number;
    pageWidth: number;
  }

  export interface FlipEvent<T = unknown> {
    data: T;
    object: PageFlip;
  }

  export class PageFlip {
    constructor(inBlock: HTMLElement, setting: FlipSetting);
    loadFromHTML(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    updateFromHtml(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    loadFromImages(imagesHref: string[]): void;
    updateFromImages(imagesHref: string[]): void;
    clear(): void;
    destroy(): void;
    update(): void;
    turnToPage(page: number): void;
    turnToNextPage(): void;
    turnToPrevPage(): void;
    flip(page: number, corner?: FlipCorner): void;
    flipNext(corner?: FlipCorner): void;
    flipPrev(corner?: FlipCorner): void;
    getPageCount(): number;
    getCurrentPageIndex(): number;
    getOrientation(): FlipOrientation;
    getBoundsRect(): PageRect;
    getState(): FlippingState;
    getFlipController(): unknown;
    getUI(): { destroy(): void; update(): void; getDistElement(): HTMLElement; getWrapper(): HTMLElement };
    getRender(): { update(): void; reload(): void; drawFrame?: () => void };
    on(event: string, callback: (e: FlipEvent) => void): this;
    off(event: string): void;
  }
}
