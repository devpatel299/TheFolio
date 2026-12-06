import type {
  BookmarkCollection,
  BookmarkItem,
  MagazineProgressRecord,
  ReaderSettings,
  ReadingProgressRecord,
} from '../types/editorial';

const STORAGE_KEYS = {
  APP_THEME: 'folio:appTheme',
  READER_SETTINGS: 'folio:readerSettings',
  ARTICLE_PROGRESS: 'folio:articleProgress',
  MAGAZINE_PROGRESS: 'folio:magazineProgress',
  BOOKMARKS: 'folio:bookmarks',
  COLLECTIONS: 'folio:collections',
  RECENT_SEARCHES: 'folio:recentSearches',
} as const;

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  fontSize: 18,
  fontFamily: 'serif',
  lineSpacing: 'balanced',
  readingWidth: 'standard',
  readerTheme: 'paper',
  defaultReadingMode: 'scroll',
};

export const DEFAULT_COLLECTIONS: BookmarkCollection[] = [
  { id: 'read-later', name: 'Read Later', isSystem: true },
  { id: 'favorites', name: 'Favorites', isSystem: true },
  { id: 'technology', name: 'Technology', isSystem: true },
  { id: 'research', name: 'Research', isSystem: true },
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storageService = {
  loadAppTheme(): 'beige' | 'dark' {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.APP_THEME);
      return saved === 'dark' ? 'dark' : 'beige';
    } catch {
      return 'beige';
    }
  },
  saveAppTheme(theme: 'beige' | 'dark'): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.APP_THEME, theme);
    } catch {
      // ignore
    }
  },

  loadReaderSettings(): ReaderSettings {
    return { ...DEFAULT_READER_SETTINGS, ...safeRead<Partial<ReaderSettings>>(STORAGE_KEYS.READER_SETTINGS, {}) };
  },
  saveReaderSettings(settings: ReaderSettings): void {
    safeWrite(STORAGE_KEYS.READER_SETTINGS, settings);
  },

  loadArticleProgress(): Record<string, ReadingProgressRecord> {
    return safeRead<Record<string, ReadingProgressRecord>>(STORAGE_KEYS.ARTICLE_PROGRESS, {});
  },
  saveArticleProgress(progress: Record<string, ReadingProgressRecord>): void {
    safeWrite(STORAGE_KEYS.ARTICLE_PROGRESS, progress);
  },

  loadMagazineProgress(): Record<string, MagazineProgressRecord> {
    return safeRead<Record<string, MagazineProgressRecord>>(STORAGE_KEYS.MAGAZINE_PROGRESS, {});
  },
  saveMagazineProgress(progress: Record<string, MagazineProgressRecord>): void {
    safeWrite(STORAGE_KEYS.MAGAZINE_PROGRESS, progress);
  },

  loadBookmarks(): BookmarkItem[] {
    return safeRead<BookmarkItem[]>(STORAGE_KEYS.BOOKMARKS, []);
  },
  saveBookmarks(bookmarks: BookmarkItem[]): void {
    safeWrite(STORAGE_KEYS.BOOKMARKS, bookmarks);
  },

  loadCollections(): BookmarkCollection[] {
    const saved = safeRead<BookmarkCollection[]>(STORAGE_KEYS.COLLECTIONS, DEFAULT_COLLECTIONS);
    return saved.length > 0 ? saved : DEFAULT_COLLECTIONS;
  },
  saveCollections(collections: BookmarkCollection[]): void {
    safeWrite(STORAGE_KEYS.COLLECTIONS, collections);
  },

  loadRecentSearches(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.RECENT_SEARCHES, [
      'Limestone architecture',
      'Ocean acoustics',
      'Monograph',
    ]);
  },
  saveRecentSearches(searches: string[]): void {
    safeWrite(STORAGE_KEYS.RECENT_SEARCHES, searches.slice(0, 8));
  },

  clearReadingHistory(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.ARTICLE_PROGRESS);
      window.localStorage.removeItem(STORAGE_KEYS.MAGAZINE_PROGRESS);
    } catch {
      // ignore
    }
  },
};
