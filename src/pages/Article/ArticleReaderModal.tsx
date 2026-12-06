import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ExternalLink,
  Pause,
  Play,
  Share2,
  SlidersHorizontal,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useEditorial } from '../../context/EditorialContext';
import { EditorialImage } from '../../components/shared/EditorialImage';
import { ArticleBlockRenderer } from '../../components/reader/ArticleBlockRenderer';
import { FullScreenArticleBook } from '../../components/reader/FullScreenArticleBook';
import {
  calculateReadingPercent,
  formatEditorialDate,
} from '../../utils/editorialLogic';
import type { Article, ReaderTheme, ReadingMode } from '../../types/editorial';

interface ArticleReaderModalProps {
  article: Article;
}

const THEME_STYLES: Record<
  ReaderTheme,
  { bg: string; text: string; muted: string; border: string; surface: string; isNight: boolean }
> = {
  paper: {
    bg: 'bg-[#F5F0E6]',
    text: 'text-[#171613]',
    muted: 'text-[#625D53]',
    border: 'border-[#D6CBB9]',
    surface: 'bg-[#EDE5D5]',
    isNight: false,
  },
  ivory: {
    bg: 'bg-[#FAF7F0]',
    text: 'text-[#171613]',
    muted: 'text-[#5C574E]',
    border: 'border-[#DFD6C7]',
    surface: 'bg-[#F0EAE0]',
    isNight: false,
  },
  night: {
    bg: 'bg-[#161513]',
    text: 'text-[#EFECE6]',
    muted: 'text-[#A49D91]',
    border: 'border-[#2D2924]',
    surface: 'bg-[#211F1B]',
    isNight: true,
  },
};

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({ article }) => {
  const {
    articles,
    closeArticle,
    openArticle,
    readerSettings,
    updateReaderSettings,
    articleProgress,
    saveArticleProgress,
    isBookmarked,
    toggleBookmark,
    bookmarks,
    collections,
    updateBookmarkCollections,
    showToast,
  } = useEditorial();

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const persistTimerRef = useRef<number | null>(null);
  const latestScrollRef = useRef<{ pct: number; scrollTop: number; bookPage: number }>({
    pct: articleProgress[article.id]?.percent ?? 0,
    scrollTop: articleProgress[article.id]?.scrollPosition ?? 0,
    bookPage: articleProgress[article.id]?.bookPage ?? 0,
  });
  const [scrollPercent, setScrollPercent] = useState<number>(
    articleProgress[article.id]?.percent ?? 0
  );
  const [controlsOpen, setControlsOpen] = useState(false);
  const [collectionMenuOpen, setCollectionMenuOpen] = useState(false);
  const [readingMode, setReadingMode] = useState<ReadingMode>(readerSettings.defaultReadingMode);
  const [bookPageIndex, setBookPageIndex] = useState<number>(
    () => articleProgress[article.id]?.bookPage ?? 0
  );

  // Text-to-speech state
  const [ttsState, setTtsState] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const theme = THEME_STYLES[readerSettings.readerTheme];
  const saved = isBookmarked('article', article.id);
  const existingBookmark = bookmarks.find((b) => b.type === 'article' && b.targetId === article.id);

  // Restore scroll position and focus scroll container on open for immediate keyboard scrolling
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const savedPos = articleProgress[article.id]?.scrollPosition ?? 0;
    requestAnimationFrame(() => {
      if (savedPos > 40 && readingMode === 'scroll') {
        el.scrollTo({ top: savedPos, behavior: 'auto' });
      } else {
        el.scrollTo({ top: 0, behavior: 'auto' });
      }
      el.focus({ preventScroll: true });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article.id]);

  // Flush any pending scroll progress on unmount or article switch
  useEffect(() => {
    return () => {
      if (persistTimerRef.current !== null) {
        window.clearTimeout(persistTimerRef.current);
        persistTimerRef.current = null;
        const latest = latestScrollRef.current;
        saveArticleProgress(article.id, latest.pct, latest.scrollTop, latest.bookPage);
      }
    };
  }, [article.id, saveArticleProgress]);

  // Cancel TTS on unmount or article switch
  useEffect(() => {
    return () => {
      if (ttsSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [article.id, ttsSupported]);

  // Keyboard shortcut: Escape closes scroll reader (FullScreenArticleBook handles its own keys)
  useEffect(() => {
    if (readingMode === 'book') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (controlsOpen) {
          setControlsOpen(false);
        } else if (collectionMenuOpen) {
          setCollectionMenuOpen(false);
        } else {
          closeArticle();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeArticle, controlsOpen, collectionMenuOpen, readingMode]);

  const handleBookPageChange = useCallback(
    (pageIndex: number, totalPages: number) => {
      setBookPageIndex(pageIndex);
      const pct = totalPages > 0 ? Math.round(((pageIndex + 1) / totalPages) * 100) : 0;
      setScrollPercent(pct);
      saveArticleProgress(article.id, pct, latestScrollRef.current.scrollTop, pageIndex);
    },
    [article.id, saveArticleProgress]
  );

  const enterBookMode = useCallback(() => {
    setControlsOpen(false);
    setCollectionMenuOpen(false);
    setReadingMode('book');
    if (typeof document !== 'undefined' && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }, []);

  const exitBookMode = useCallback(() => {
    setReadingMode('scroll');
    updateReaderSettings({ defaultReadingMode: 'scroll' });
  }, [updateReaderSettings]);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el || readingMode !== 'scroll') return;
    const pct = calculateReadingPercent(el.scrollTop, el.scrollHeight, el.clientHeight);
    latestScrollRef.current = { pct, scrollTop: el.scrollTop, bookPage: bookPageIndex };
    setScrollPercent((prev) => (prev === pct ? prev : pct));

    // Debounce context & localStorage persistence so scrolling stays at a locked 60fps
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
    }
    persistTimerRef.current = window.setTimeout(() => {
      persistTimerRef.current = null;
      const latest = latestScrollRef.current;
      saveArticleProgress(article.id, latest.pct, latest.scrollTop, latest.bookPage);
    }, 350);
  }, [article.id, bookPageIndex, readingMode, saveArticleProgress]);

  const handleToggleTts = () => {
    if (!ttsSupported) {
      showToast('Speech synthesis is unavailable in this browser');
      return;
    }
    const synth = window.speechSynthesis;
    if (ttsState === 'speaking') {
      synth.pause();
      setTtsState('paused');
      return;
    }
    if (ttsState === 'paused') {
      synth.resume();
      setTtsState('speaking');
      return;
    }
    synth.cancel();
    const spokenText = [
      article.headline,
      article.subtitle,
      ...article.body.map((b) => b.text || b.answer || '').filter(Boolean),
    ].join('. ');
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = 0.98;
    utterance.onend = () => setTtsState('idle');
    utterance.onerror = () => setTtsState('idle');
    synth.speak(utterance);
    setTtsState('speaking');
  };

  const handleStopTts = () => {
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setTtsState('idle');
  };

  const handleShare = async () => {
    const shareText = `${article.headline} — ${article.publicationName}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: article.headline,
          text: article.subtitle,
          url: window.location.href,
        });
        return;
      }
      await navigator.clipboard.writeText(`${shareText} (${article.originalSourceUrl})`);
      showToast('Article reference copied to clipboard');
    } catch {
      showToast('Share ready: ' + article.headline);
    }
  };

  const widthClass =
    readerSettings.readingWidth === 'narrow'
      ? 'max-w-[580px]'
      : readerSettings.readingWidth === 'wide'
        ? 'max-w-[780px]'
        : 'max-w-[680px]';

  const fontClass = readerSettings.fontFamily === 'serif' ? 'font-serif' : 'font-sans';
  const lineHeightClass =
    readerSettings.lineSpacing === 'compact'
      ? 'leading-[1.55]'
      : readerSettings.lineSpacing === 'airy'
        ? 'leading-[1.95]'
        : 'leading-[1.78]';

  const relatedArticles = useMemo(
    () =>
      article.relatedIds
        .map((id) => articles.find((a) => a.id === id))
        .filter((a): a is Article => Boolean(a)),
    [article.relatedIds, articles]
  );

  const firstParagraphIdx = article.body.findIndex((b) => b.type === 'paragraph');

  // Pure full-screen real-book page-flipping experience with ONLY a single top-right Exit button
  if (readingMode === 'book') {
    return (
      <FullScreenArticleBook
        article={article}
        readerSettings={readerSettings}
        initialBookPage={bookPageIndex}
        onPageChange={handleBookPageChange}
        onExit={exitBookMode}
      />
    );
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Reading article: ${article.headline}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`fixed inset-0 h-[100dvh] max-h-[100dvh] overflow-hidden z-50 flex flex-col ${theme.bg} ${theme.text} paper-grain`}
    >
      {/* Top Thin Reading Progress Indicator */}
      <div className="h-[3px] w-full bg-transparent shrink-0">
        <div
          className="h-full bg-[#947653] transition-[width] duration-150"
          style={{ width: `${scrollPercent}%` }}
        />
      </div>

      {/* Minimal Calm Reader App Bar */}
      <header
        className={`h-[54px] px-3 sm:px-6 border-b ${theme.border} ${theme.bg} flex items-center justify-between gap-3 shrink-0`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={closeArticle}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label="Back to feed"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className={`text-xs truncate hidden sm:inline ${theme.muted}`}>
            {article.category} · {scrollPercent}% read
          </span>
        </div>

        {/* Mode Quick Toggle (Scroll vs Book Turn) + Reader Tools */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={enterBookMode}
            className={`px-2.5 sm:px-3 min-h-[38px] rounded-lg border ${theme.border} text-xs font-medium flex items-center gap-1.5 whitespace-nowrap hover:bg-black/5 transition-colors`}
            aria-label="Switch to Full-Screen Book Page-Flip Mode"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Book Mode</span>
          </button>

          {/* Listen to article TTS */}
          <button
            type="button"
            onClick={handleToggleTts}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-black/5 transition-colors"
            aria-label={
              ttsState === 'speaking'
                ? 'Pause audio narration'
                : ttsState === 'paused'
                  ? 'Resume audio narration'
                  : 'Listen to article'
            }
          >
            {ttsState === 'speaking' ? (
              <Pause className="w-[18px] h-[18px] text-[#947653]" aria-hidden="true" />
            ) : ttsState === 'paused' ? (
              <Play className="w-[18px] h-[18px] text-[#947653]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>

          {ttsState !== 'idle' && (
            <button
              type="button"
              onClick={handleStopTts}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-black/5 transition-colors"
              aria-label="Stop narration"
            >
              <Square className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          {/* Typography & Reading Controls Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              setControlsOpen((v) => !v);
              setCollectionMenuOpen(false);
            }}
            aria-expanded={controlsOpen}
            aria-label="Reading display settings"
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg transition-colors ${
              controlsOpen ? 'bg-[#947653] text-[#F5F0E6]' : 'hover:bg-black/5'
            }`}
          >
            <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          {/* Bookmark & Collection Menu */}
          <button
            type="button"
            onClick={() => {
              if (!saved) {
                toggleBookmark(
                  { type: 'article', targetId: article.id, collectionIds: ['read-later'] },
                  'article'
                );
              } else {
                setCollectionMenuOpen((v) => !v);
                setControlsOpen(false);
              }
            }}
            aria-label={saved ? 'Manage article collections or unsave' : 'Bookmark article'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-black/5 transition-colors"
          >
            {saved ? (
              <BookmarkCheck className="w-[18px] h-[18px] text-[#947653]" aria-hidden="true" />
            ) : (
              <Bookmark className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share article"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-black/5 transition-colors"
          >
            <Share2 className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Popover: Typography & Theme Controls */}
      <AnimatePresence>
        {controlsOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className={`absolute top-[60px] right-3 sm:right-6 z-40 w-[308px] max-w-[calc(100vw-24px)] p-5 rounded-xl border ${theme.border} ${theme.surface} shadow-xl space-y-5`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.09em]">Reading Comfort</h2>
              <button
                type="button"
                onClick={() => setControlsOpen(false)}
                aria-label="Close display settings"
                className="p-1 rounded hover:bg-black/5"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Reading Surface Theme */}
            <div>
              <span className={`block text-[11px] uppercase tracking-[0.06em] mb-2 ${theme.muted}`}>
                Paper Surface
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'paper', label: 'Warm Paper', swatch: 'bg-[#F5F0E6] text-[#171613]' },
                    { id: 'ivory', label: 'Soft Ivory', swatch: 'bg-[#FAF7F0] text-[#171613]' },
                    { id: 'night', label: 'Night Ink', swatch: 'bg-[#161513] text-[#EFECE6]' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateReaderSettings({ readerTheme: item.id })}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border transition-all ${item.swatch} ${
                      readerSettings.readerTheme === item.id
                        ? 'ring-2 ring-[#947653] border-transparent'
                        : 'border-[#D6CBB9]/60'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Type Size */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] uppercase tracking-[0.06em] ${theme.muted}`}>
                  Type Size
                </span>
                <span className="text-xs font-medium tabular-nums">{readerSettings.fontSize}px</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateReaderSettings({ fontSize: Math.max(15, readerSettings.fontSize - 1) })
                  }
                  aria-label="Decrease font size"
                  className={`flex-1 py-2 rounded-lg border ${theme.border} text-sm font-serif hover:bg-black/5`}
                >
                  A−
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateReaderSettings({ fontSize: Math.min(24, readerSettings.fontSize + 1) })
                  }
                  aria-label="Increase font size"
                  className={`flex-1 py-2 rounded-lg border ${theme.border} text-base font-serif hover:bg-black/5`}
                >
                  A+
                </button>
              </div>
            </div>

            {/* Typeface */}
            <div>
              <span className={`block text-[11px] uppercase tracking-[0.06em] mb-2 ${theme.muted}`}>
                Reading Typeface
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateReaderSettings({ fontFamily: 'serif' })}
                  className={`py-2 rounded-lg border text-xs font-serif ${
                    readerSettings.fontFamily === 'serif'
                      ? 'bg-[#171613] text-[#F5F0E6] border-transparent'
                      : `${theme.border} hover:bg-black/5`
                  }`}
                >
                  Newsreader Serif
                </button>
                <button
                  type="button"
                  onClick={() => updateReaderSettings({ fontFamily: 'sans' })}
                  className={`py-2 rounded-lg border text-xs font-sans ${
                    readerSettings.fontFamily === 'sans'
                      ? 'bg-[#171613] text-[#F5F0E6] border-transparent'
                      : `${theme.border} hover:bg-black/5`
                  }`}
                >
                  Inter Sans
                </button>
              </div>
            </div>

            {/* Line Spacing & Column Width */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className={`block text-[11px] uppercase tracking-[0.06em] mb-2 ${theme.muted}`}>
                  Leading
                </span>
                <div className="flex gap-1">
                  {(['compact', 'balanced', 'airy'] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => updateReaderSettings({ lineSpacing: sp })}
                      className={`flex-1 py-1.5 rounded text-[11px] capitalize border ${
                        readerSettings.lineSpacing === sp
                          ? 'bg-[#947653] text-[#F5F0E6] border-transparent'
                          : theme.border
                      }`}
                    >
                      {sp[0].toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className={`block text-[11px] uppercase tracking-[0.06em] mb-2 ${theme.muted}`}>
                  Column
                </span>
                <div className="flex gap-1">
                  {(['narrow', 'standard', 'wide'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => updateReaderSettings({ readingWidth: w })}
                      className={`flex-1 py-1.5 rounded text-[11px] capitalize border ${
                        readerSettings.readingWidth === w
                          ? 'bg-[#947653] text-[#F5F0E6] border-transparent'
                          : theme.border
                      }`}
                    >
                      {w[0].toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popover: Bookmark Collection Selector */}
      <AnimatePresence>
        {collectionMenuOpen && existingBookmark && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`absolute top-[60px] right-3 sm:right-14 z-40 w-[260px] p-4 rounded-xl border ${theme.border} ${theme.surface} shadow-xl space-y-3`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                Save to Collections
              </span>
              <button
                type="button"
                onClick={() => setCollectionMenuOpen(false)}
                aria-label="Close collection menu"
                className="p-1"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-1.5">
              {collections.map((col) => {
                const checked = existingBookmark.collectionIds.includes(col.id);
                return (
                  <label
                    key={col.id}
                    className="flex items-center gap-2.5 py-1.5 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const nextIds = checked
                          ? existingBookmark.collectionIds.filter((id) => id !== col.id)
                          : [...existingBookmark.collectionIds, col.id];
                        updateBookmarkCollections(existingBookmark.id, nextIds);
                      }}
                      className="accent-[#947653] rounded"
                    />
                    <span>{col.name}</span>
                  </label>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                toggleBookmark(
                  { type: 'article', targetId: article.id, collectionIds: ['read-later'] },
                  'article'
                );
                setCollectionMenuOpen(false);
              }}
              className={`w-full py-2 rounded-lg border ${theme.border} text-xs text-red-700 dark:text-red-400 hover:bg-black/5`}
            >
              Remove from Library
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Scrollable or Paginated Book Reading Surface */}
      <div
        ref={scrollContainerRef}
        tabIndex={-1}
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll px-5 sm:px-8 py-8 sm:py-12 focus:outline-none"
      >
        <article className={`mx-auto ${widthClass}`}>
          {/* Editorial Article Header (layout adapts for Opinion essays) */}
          <header
            className={`pb-8 border-b ${theme.border} ${
              article.format === 'opinion' ? 'text-center' : 'text-left'
            }`}
          >
            <div
              className={`flex flex-wrap items-center gap-2 text-xs ${theme.muted} ${
                article.format === 'opinion' ? 'justify-center' : ''
              }`}
            >
              <span className="font-semibold text-[#947653] uppercase tracking-[0.08em]">
                {article.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{article.format.replace('-', ' ')}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{article.readingMinutes} min read</span>
            </div>

            <h1 className="mt-4 font-display text-[2rem] sm:text-[2.75rem] lg:text-[3.1rem] leading-[1.08] font-medium tracking-[-0.02em]">
              {article.headline}
            </h1>

            <p className={`mt-4 font-serif text-lg sm:text-xl leading-relaxed ${theme.muted}`}>
              {article.subtitle}
            </p>

            {/* Author & Publication Attribution */}
            <div
              className={`mt-6 pt-5 border-t ${theme.border} flex flex-wrap items-center justify-between gap-3 text-xs ${theme.muted}`}
            >
              <div>
                <span className="font-semibold text-current">{article.author.name}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{article.author.role}</span>
              </div>
              <div className="tabular-nums">
                <span>Published {formatEditorialDate(article.publishedAt)}</span>
                {article.updatedAt && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>Updated {formatEditorialDate(article.updatedAt)}</span>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Hero Photograph Plate */}
          {article.heroImage && (
            <figure className="my-8 sm:my-10">
              <EditorialImage
                src={article.heroImage}
                alt={article.heroCaption || article.headline}
                aspectClass={article.format === 'photo-essay' ? 'aspect-[4/3]' : 'aspect-[16/10]'}
                className="rounded-md"
                loading="eager"
              />
              {(article.heroCaption || article.heroCredit) && (
                <figcaption className={`mt-3 text-xs font-serif italic leading-relaxed ${theme.muted}`}>
                  {article.heroCaption}
                  {article.heroCredit && (
                    <span className="not-italic ml-2 opacity-80">{article.heroCredit}</span>
                  )}
                </figcaption>
              )}
            </figure>
          )}

          {/* Reading Body */}
          <div className="mt-8 space-y-6">
            {article.body.map((block, idx) => (
              <ArticleBlockRenderer
                key={idx}
                block={block}
                index={idx}
                isFirstParagraph={idx === firstParagraphIdx}
                isNight={theme.isNight}
                fontClass={fontClass}
                lineHeightClass={lineHeightClass}
                fontSizePx={readerSettings.fontSize}
              />
            ))}
          </div>

          {/* Author Colophon & Source Attribution */}
          <footer className={`mt-12 pt-7 border-t ${theme.border} space-y-6`}>
            <div className={`p-5 rounded-lg border ${theme.border} ${theme.surface}`}>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#947653]">
                About the Author & Source
              </p>
              <p className="mt-2 font-serif text-base font-medium">
                {article.author.name} · {article.author.location}
              </p>
              <p className={`mt-1 text-sm leading-relaxed ${theme.muted}`}>{article.author.bio}</p>
              <div className={`mt-4 pt-3 border-t ${theme.border} flex flex-wrap items-center justify-between gap-2 text-xs ${theme.muted}`}>
                <span>{article.sourceAttribution}</span>
                <a
                  href={article.originalSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#947653] hover:underline"
                >
                  <span>Original reference</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <section aria-label="Related stories" className="pt-4 pb-10">
                <h2 className="font-display text-xl font-medium mb-4">Further Reading</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedArticles.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => openArticle(rel)}
                      className={`text-left p-4 rounded-lg border ${theme.border} hover:border-[#947653] transition-colors`}
                    >
                      <span className="text-[11px] font-medium text-[#947653]">
                        {rel.category} · {rel.readingMinutes} min
                      </span>
                      <p className="mt-1 font-serif text-base font-medium leading-snug">
                        {rel.headline}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </footer>
        </article>
      </div>
    </motion.div>
  );
};
