import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SAMPLE_ARTICLES } from '../data/articles';
import { SAMPLE_MAGAZINES } from '../data/magazines';
import { newsService } from '../services/newsService';
import { storageService } from '../services/storageService';
import type {
  Article,
  BookmarkCollection,
  BookmarkItem,
  MagazineIssue,
  MagazineProgressRecord,
  NavTab,
  NewsCategory,
  ReaderSettings,
  ReadingProgressRecord,
} from '../types/editorial';
import { toggleBookmarkEntry } from '../utils/editorialLogic';

interface ActiveMagazineSession {
  magazine: MagazineIssue;
  initialPage: number;
}

interface EditorialContextValue {
  articles: Article[];
  magazines: MagazineIssue[];
  isLoading: boolean;
  providerLabel: string;
  isLiveProvider: boolean;

  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  selectedCategory: NewsCategory;
  setSelectedCategory: (cat: NewsCategory) => void;

  activeArticle: Article | null;
  openArticle: (article: Article) => void;
  closeArticle: () => void;

  activeMagazine: ActiveMagazineSession | null;
  openMagazine: (magazine: MagazineIssue, initialPage?: number) => void;
  closeMagazine: () => void;

  isSearchOpen: boolean;
  openSearch: (initialQuery?: string) => void;
  closeSearch: () => void;
  searchInitialQuery: string;

  appTheme: 'beige' | 'dark';
  setAppTheme: (theme: 'beige' | 'dark') => void;
  toggleAppTheme: () => void;

  readerSettings: ReaderSettings;
  updateReaderSettings: (patch: Partial<ReaderSettings>) => void;

  articleProgress: Record<string, ReadingProgressRecord>;
  saveArticleProgress: (articleId: string, percent: number, scrollPosition: number, bookPage?: number) => void;

  magazineProgress: Record<string, MagazineProgressRecord>;
  saveMagazineProgress: (magazineId: string, currentPage: number, totalPages: number) => void;

  bookmarks: BookmarkItem[];
  collections: BookmarkCollection[];
  isBookmarked: (type: BookmarkItem['type'], targetId: string, pageNumber?: number) => boolean;
  toggleBookmark: (
    entry: Omit<BookmarkItem, 'id' | 'savedAt'>,
    labelForToast?: string
  ) => void;
  updateBookmarkCollections: (bookmarkId: string, collectionIds: string[]) => void;
  createCollection: (name: string) => BookmarkCollection | null;
  deleteCollection: (collectionId: string) => void;

  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  removeRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  clearHistory: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const EditorialContext = createContext<EditorialContextValue | null>(null);

export const EditorialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [articles, setArticles] = useState<Article[]>(SAMPLE_ARTICLES);
  const [magazines, setMagazines] = useState<MagazineIssue[]>(SAMPLE_MAGAZINES);
  const [isLoading, setIsLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('Top Stories');

  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [activeMagazine, setActiveMagazine] = useState<ActiveMagazineSession | null>(null);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');

  const [appTheme, setAppThemeState] = useState<'beige' | 'dark'>(() => storageService.loadAppTheme());
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(() =>
    storageService.loadReaderSettings()
  );
  const [articleProgress, setArticleProgress] = useState<Record<string, ReadingProgressRecord>>(() =>
    storageService.loadArticleProgress()
  );
  const [magazineProgress, setMagazineProgress] = useState<Record<string, MagazineProgressRecord>>(() =>
    storageService.loadMagazineProgress()
  );
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => storageService.loadBookmarks());
  const [collections, setCollections] = useState<BookmarkCollection[]>(() =>
    storageService.loadCollections()
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    storageService.loadRecentSearches()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (appTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storageService.saveAppTheme(appTheme);
  }, [appTheme]);

  // Load from newsService provider on mount
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    Promise.all([newsService.fetchArticles(), newsService.fetchMagazines()])
      .then(([loadedArticles, loadedMagazines]) => {
        if (!active) return;
        setArticles(loadedArticles);
        setMagazines(loadedMagazines);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Global keyboard shortcut: '/' opens search when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !isSearchOpen &&
        !activeArticle &&
        !activeMagazine &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, activeArticle, activeMagazine]);

  const setAppTheme = useCallback((theme: 'beige' | 'dark') => {
    setAppThemeState(theme);
  }, []);

  const toggleAppTheme = useCallback(() => {
    setAppThemeState((prev) => (prev === 'beige' ? 'dark' : 'beige'));
  }, []);

  const updateReaderSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setReaderSettings((prev) => {
      const next = { ...prev, ...patch };
      storageService.saveReaderSettings(next);
      return next;
    });
  }, []);

  const openArticle = useCallback((article: Article) => {
    setActiveArticle(article);
    setArticleProgress((prev) => {
      const existing = prev[article.id];
      const nextRecord: ReadingProgressRecord = {
        articleId: article.id,
        percent: existing ? Math.max(existing.percent, 4) : 4,
        scrollPosition: existing?.scrollPosition ?? 0,
        bookPage: existing?.bookPage ?? 0,
        lastReadAt: new Date().toISOString(),
        completed: existing?.completed ?? false,
      };
      const updated = { ...prev, [article.id]: nextRecord };
      storageService.saveArticleProgress(updated);
      return updated;
    });
  }, []);

  const closeArticle = useCallback(() => {
    setActiveArticle(null);
  }, []);

  const saveArticleProgress = useCallback(
    (articleId: string, percent: number, scrollPosition: number, bookPage?: number) => {
      setArticleProgress((prev) => {
        const existing = prev[articleId];
        const clamped = Math.max(0, Math.min(100, Math.round(percent)));
        const completed = existing?.completed || clamped >= 92;
        const nextRecord: ReadingProgressRecord = {
          articleId,
          percent: completed ? Math.max(clamped, 100) : Math.max(clamped, existing?.percent ?? 0),
          scrollPosition,
          bookPage: bookPage ?? existing?.bookPage ?? 0,
          lastReadAt: new Date().toISOString(),
          completed,
        };
        const updated = { ...prev, [articleId]: nextRecord };
        storageService.saveArticleProgress(updated);
        return updated;
      });
    },
    []
  );

  const openMagazine = useCallback(
    (magazine: MagazineIssue, initialPage?: number) => {
      const saved = magazineProgress[magazine.id];
      const targetPage = initialPage ?? saved?.currentPage ?? 1;
      setActiveMagazine({ magazine, initialPage: targetPage });
    },
    [magazineProgress]
  );

  const closeMagazine = useCallback(() => {
    setActiveMagazine(null);
  }, []);

  const saveMagazineProgress = useCallback(
    (magazineId: string, currentPage: number, totalPages: number) => {
      setMagazineProgress((prev) => {
        const nextRecord: MagazineProgressRecord = {
          magazineId,
          currentPage,
          totalPages,
          lastReadAt: new Date().toISOString(),
          completed: currentPage >= totalPages,
        };
        const updated = { ...prev, [magazineId]: nextRecord };
        storageService.saveMagazineProgress(updated);
        return updated;
      });
    },
    []
  );

  const isBookmarked = useCallback(
    (type: BookmarkItem['type'], targetId: string, pageNumber?: number) => {
      return bookmarks.some(
        (b) =>
          b.type === type &&
          b.targetId === targetId &&
          (b.pageNumber ?? null) === (pageNumber ?? null)
      );
    },
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    (entry: Omit<BookmarkItem, 'id' | 'savedAt'>, labelForToast?: string) => {
      setBookmarks((prev) => {
        const existed = prev.some(
          (b) =>
            b.type === entry.type &&
            b.targetId === entry.targetId &&
            (b.pageNumber ?? null) === (entry.pageNumber ?? null)
        );
        const next = toggleBookmarkEntry(prev, entry);
        storageService.saveBookmarks(next);
        showToast(
          existed
            ? `Removed ${labelForToast ?? 'item'} from library`
            : `Saved ${labelForToast ?? 'item'} to library`
        );
        return next;
      });
    },
    [showToast]
  );

  const updateBookmarkCollections = useCallback((bookmarkId: string, collectionIds: string[]) => {
    setBookmarks((prev) => {
      const next = prev.map((b) =>
        b.id === bookmarkId
          ? { ...b, collectionIds: collectionIds.length > 0 ? collectionIds : ['read-later'] }
          : b
      );
      storageService.saveBookmarks(next);
      return next;
    });
  }, []);

  const createCollection = useCallback(
    (name: string): BookmarkCollection | null => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36);
      const created: BookmarkCollection = { id: slug, name: trimmed, isSystem: false };
      setCollections((prev) => {
        const next = [...prev, created];
        storageService.saveCollections(next);
        return next;
      });
      showToast(`Created collection “${trimmed}”`);
      return created;
    },
    [showToast]
  );

  const deleteCollection = useCallback(
    (collectionId: string) => {
      setCollections((prev) => {
        const target = prev.find((c) => c.id === collectionId);
        if (!target || target.isSystem) return prev;
        const next = prev.filter((c) => c.id !== collectionId);
        storageService.saveCollections(next);
        showToast(`Deleted collection “${target.name}”`);
        return next;
      });
      setBookmarks((prev) => {
        const next = prev.map((b) => {
          const filtered = b.collectionIds.filter((id) => id !== collectionId);
          return { ...b, collectionIds: filtered.length > 0 ? filtered : ['read-later'] };
        });
        storageService.saveBookmarks(next);
        return next;
      });
    },
    [showToast]
  );

  const openSearch = useCallback((initialQuery = '') => {
    setSearchInitialQuery(initialQuery);
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setSearchInitialQuery('');
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      storageService.saveRecentSearches(next);
      return next;
    });
  }, []);

  const removeRecentSearch = useCallback((term: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((t) => t !== term);
      storageService.saveRecentSearches(next);
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    storageService.saveRecentSearches([]);
    showToast('Cleared recent search history');
  }, [showToast]);

  const clearHistory = useCallback(() => {
    storageService.clearReadingHistory();
    setArticleProgress({});
    setMagazineProgress({});
    showToast('Reading history cleared');
  }, [showToast]);

  const value = useMemo<EditorialContextValue>(
    () => ({
      articles,
      magazines,
      isLoading,
      providerLabel: newsService.label,
      isLiveProvider: newsService.isLive,
      activeTab,
      setActiveTab,
      selectedCategory,
      setSelectedCategory,
      activeArticle,
      openArticle,
      closeArticle,
      activeMagazine,
      openMagazine,
      closeMagazine,
      isSearchOpen,
      openSearch,
      closeSearch,
      searchInitialQuery,
      appTheme,
      setAppTheme,
      toggleAppTheme,
      readerSettings,
      updateReaderSettings,
      articleProgress,
      saveArticleProgress,
      magazineProgress,
      saveMagazineProgress,
      bookmarks,
      collections,
      isBookmarked,
      toggleBookmark,
      updateBookmarkCollections,
      createCollection,
      deleteCollection,
      recentSearches,
      addRecentSearch,
      removeRecentSearch,
      clearRecentSearches,
      clearHistory,
      toastMessage,
      showToast,
    }),
    [
      articles,
      magazines,
      isLoading,
      activeTab,
      selectedCategory,
      activeArticle,
      openArticle,
      closeArticle,
      activeMagazine,
      openMagazine,
      closeMagazine,
      isSearchOpen,
      openSearch,
      closeSearch,
      searchInitialQuery,
      appTheme,
      setAppTheme,
      toggleAppTheme,
      readerSettings,
      updateReaderSettings,
      articleProgress,
      saveArticleProgress,
      magazineProgress,
      saveMagazineProgress,
      bookmarks,
      collections,
      isBookmarked,
      toggleBookmark,
      updateBookmarkCollections,
      createCollection,
      deleteCollection,
      recentSearches,
      addRecentSearch,
      removeRecentSearch,
      clearRecentSearches,
      clearHistory,
      toastMessage,
      showToast,
    ]
  );

  return <EditorialContext.Provider value={value}>{children}</EditorialContext.Provider>;
};

export function useEditorial(): EditorialContextValue {
  const ctx = useContext(EditorialContext);
  if (!ctx) throw new Error('useEditorial must be used within EditorialProvider');
  return ctx;
}
