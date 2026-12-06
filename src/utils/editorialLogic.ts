import type {
  Article,
  BookmarkItem,
  MagazineIssue,
  ReadingProgressRecord,
  SearchFilters,
} from '../types/editorial';

/**
 * Computes clamped reading progress percentage (0 to 100).
 */
export function calculateReadingPercent(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number
): number {
  const maxScrollable = scrollHeight - clientHeight;
  if (maxScrollable <= 0) return 100;
  const raw = Math.round((scrollTop / maxScrollable) * 100);
  return Math.max(0, Math.min(100, raw));
}

/**
 * Determines whether a dragged magazine/book page should complete the turn
 * or spring back based on normalized progress (0..1) and horizontal velocity (px/ms).
 */
export function shouldCompletePageTurn(
  progress: number,
  velocityPxPerMs: number,
  direction: 'next' | 'prev'
): boolean {
  const clamped = Math.max(0, Math.min(1, progress));
  const directionalVelocity = direction === 'next' ? -velocityPxPerMs : velocityPxPerMs;
  if (directionalVelocity > 0.35 && clamped > 0.08) {
    return true;
  }
  if (directionalVelocity < -0.35 && clamped < 0.85) {
    return false;
  }
  return clamped >= 0.32;
}

/**
 * Calculates valid page index bounds for single-page or double-page spread view.
 * In double-page spread mode:
 *   Index 0 -> Cover alone [1]
 *   Index 1 -> Spread [2, 3]
 *   Index 2 -> Spread [4, 5] ...
 */
export function getSpreadPages(
  currentPage: number,
  totalPages: number,
  isSpread: boolean
): number[] {
  const safePage = Math.max(1, Math.min(totalPages, currentPage));
  if (!isSpread) {
    return [safePage];
  }
  if (safePage === 1) {
    return [1];
  }
  // Even pages are always on the left of a spread, odd on the right
  const leftPage = safePage % 2 === 0 ? safePage : safePage - 1;
  const rightPage = leftPage + 1;
  if (rightPage <= totalPages) {
    return [leftPage, rightPage];
  }
  return [leftPage];
}

export function getNextMagazinePage(
  currentPage: number,
  totalPages: number,
  isSpread: boolean
): number {
  if (!isSpread) {
    return Math.min(totalPages, currentPage + 1);
  }
  if (currentPage === 1) {
    return Math.min(totalPages, 2);
  }
  const [left] = getSpreadPages(currentPage, totalPages, true);
  return Math.min(totalPages, left + 2);
}

export function getPrevMagazinePage(
  currentPage: number,
  totalPages: number,
  isSpread: boolean
): number {
  if (!isSpread) {
    return Math.max(1, currentPage - 1);
  }
  const [left] = getSpreadPages(currentPage, totalPages, true);
  if (left <= 2) {
    return 1;
  }
  return Math.max(1, left - 2);
}

/**
 * Splits an article's blocks into balanced "book pages" for Book Reading Mode.
 */
export function paginateArticleBlocks<T>(blocks: T[], blocksPerPage = 3): T[][] {
  if (blocks.length === 0) return [];
  const size = Math.max(1, blocksPerPage);
  const pages: T[][] = [];
  for (let i = 0; i < blocks.length; i += size) {
    pages.push(blocks.slice(i, i + size));
  }
  return pages;
}

/**
 * Searches and filters articles & magazines cleanly by query, type, category, and date range.
 */
export function searchEditorialCatalog(
  articles: Article[],
  magazines: MagazineIssue[],
  filters: SearchFilters,
  referenceDate: Date = new Date('2026-12-06T12:00:00Z')
): { articles: Article[]; magazines: MagazineIssue[] } {
  const q = filters.query.trim().toLowerCase();
  const cat = filters.category;

  const withinDateRange = (isoDate: string): boolean => {
    if (filters.dateRange === 'any') return true;
    const itemTime = new Date(isoDate).getTime();
    if (Number.isNaN(itemTime)) return true;
    const diffDays = (referenceDate.getTime() - itemTime) / (1000 * 60 * 60 * 24);
    if (filters.dateRange === '7d') return diffDays <= 7;
    if (filters.dateRange === '30d') return diffDays <= 30;
    if (filters.dateRange === 'archive') return diffDays > 30;
    return true;
  };

  const matchedArticles =
    filters.type === 'magazine'
      ? []
      : articles.filter((article) => {
          if (
            cat &&
            cat !== 'All' &&
            cat !== 'Top Stories' &&
            article.category !== cat &&
            !article.secondaryCategories?.includes(cat as Article['category'])
          ) {
            return false;
          }
          if (!withinDateRange(article.publishedAt)) {
            return false;
          }
          if (!q) return true;
          const haystack = [
            article.headline,
            article.subtitle,
            article.summary,
            article.category,
            article.author.name,
            article.publicationName,
            ...article.tags,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        });

  const matchedMagazines =
    filters.type === 'article'
      ? []
      : magazines.filter((mag) => {
          if (cat && cat !== 'All' && cat !== 'Top Stories' && mag.category !== cat) {
            return false;
          }
          if (!q) return true;
          const haystack = [
            mag.title,
            mag.publication,
            mag.category,
            mag.description,
            mag.coverHeadline,
            ...mag.coverSubheads,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        });

  return { articles: matchedArticles, magazines: matchedMagazines };
}

/**
 * Pure helper for toggling a bookmark item inside collections.
 */
export function toggleBookmarkEntry(
  existing: BookmarkItem[],
  entry: Omit<BookmarkItem, 'id' | 'savedAt'>,
  nowIso: string = new Date().toISOString()
): BookmarkItem[] {
  const matchIndex = existing.findIndex(
    (b) =>
      b.type === entry.type &&
      b.targetId === entry.targetId &&
      (b.pageNumber ?? null) === (entry.pageNumber ?? null)
  );

  if (matchIndex >= 0) {
    return existing.filter((_, idx) => idx !== matchIndex);
  }

  const id = `${entry.type}:${entry.targetId}${entry.pageNumber ? `:p${entry.pageNumber}` : ''}`;
  return [
    {
      ...entry,
      id,
      collectionIds: entry.collectionIds.length > 0 ? entry.collectionIds : ['read-later'],
      savedAt: nowIso,
    },
    ...existing,
  ];
}

/**
 * Computes reader statistics from progress records.
 */
export function computeReadingStats(
  articleProgress: Record<string, ReadingProgressRecord>,
  articles: Article[]
): {
  completedCount: number;
  inProgressCount: number;
  estimatedMinutesRead: number;
} {
  let completedCount = 0;
  let inProgressCount = 0;
  let estimatedMinutesRead = 0;

  for (const record of Object.values(articleProgress)) {
    const article = articles.find((a) => a.id === record.articleId);
    const duration = article?.readingMinutes ?? 5;
    if (record.completed || record.percent >= 90) {
      completedCount += 1;
      estimatedMinutesRead += duration;
    } else if (record.percent > 5) {
      inProgressCount += 1;
      estimatedMinutesRead += Math.round((duration * record.percent) / 100);
    }
  }

  return { completedCount, inProgressCount, estimatedMinutesRead };
}

export function formatEditorialDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
