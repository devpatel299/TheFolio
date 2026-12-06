export type NavTab = 'home' | 'discover' | 'magazines' | 'bookmarks' | 'profile';

export type NewsCategory =
  | 'Top Stories'
  | 'India'
  | 'World'
  | 'Business'
  | 'Technology'
  | 'Science'
  | 'Politics'
  | 'Entertainment'
  | 'Sports'
  | 'Lifestyle'
  | 'Opinion';

export type ArticleFormat =
  | 'investigative'
  | 'longform'
  | 'interview'
  | 'opinion'
  | 'breaking'
  | 'photo-essay'
  | 'explainer';

export interface AuthorProfile {
  id: string;
  name: string;
  role: string;
  location: string;
  bio: string;
}

export interface ArticleBlock {
  type:
    | 'paragraph'
    | 'subheading'
    | 'pullquote'
    | 'image'
    | 'interview-qa'
    | 'timeline'
    | 'chart'
    | 'takeaways';
  text?: string;
  attribution?: string;
  speaker?: string;
  question?: string;
  answer?: string;
  imageUrl?: string;
  caption?: string;
  credit?: string;
  figureNumber?: string;
  items?: Array<{
    label: string;
    detail: string;
    value?: number;
    unit?: string;
  }>;
  chartTitle?: string;
  chartSubtitle?: string;
}

export interface Article {
  id: string;
  headline: string;
  subtitle: string;
  summary: string;
  category: Exclude<NewsCategory, 'Top Stories'>;
  secondaryCategories?: Array<Exclude<NewsCategory, 'Top Stories'>>;
  format: ArticleFormat;
  featuredTier: 'lead' | 'featured' | 'brief' | 'visual' | 'opinion';
  author: AuthorProfile;
  publicationName: string;
  publishedAt: string; // ISO date string
  updatedAt?: string;
  readingMinutes: number;
  heroImage?: string;
  heroCaption?: string;
  heroCredit?: string;
  visualAccent?: 'stone' | 'slate' | 'ochre' | 'umber';
  sourceAttribution: string;
  originalSourceUrl: string;
  isSampleContent: boolean;
  trendingRank?: number;
  editorsPick?: boolean;
  tags: string[];
  body: ArticleBlock[];
  relatedIds: string[];
}

export type MagazineCategory =
  | 'All'
  | 'Architecture'
  | 'Travel'
  | 'Lifestyle'
  | 'Technology'
  | 'Science'
  | 'Photography'
  | 'Culture'
  | 'Current Affairs'
  | 'Business'
  | 'Special Editions';

export type MagazinePageLayout =
  | 'cover'
  | 'editorial-intro'
  | 'photo-spread'
  | 'full-bleed'
  | 'feature-opener'
  | 'multi-column'
  | 'interview'
  | 'quote-page'
  | 'infographic'
  | 'data-viz'
  | 'photo-essay'
  | 'closing';

export interface MagazinePage {
  pageNumber: number;
  sectionLabel: string;
  title: string;
  subtitle?: string;
  layout: MagazinePageLayout;
  imageUrl?: string;
  secondaryImages?: Array<{ url: string; caption: string }>;
  caption?: string;
  credit?: string;
  author?: string;
  body?: string[];
  quote?: string;
  quoteAttribution?: string;
  qa?: Array<{ q: string; a: string }>;
  stats?: Array<{ label: string; value: number; displayValue: string; note: string }>;
  steps?: Array<{ index: string; title: string; detail: string }>;
  accentTone?: 'paper' | 'sand' | 'ink';
}

export interface MagazineIssue {
  id: string;
  title: string;
  mastheadStyle: 'bodoni-classic' | 'bodoni-italic' | 'editorial-tracked' | 'minimal-monolith' | 'split-folio';
  publication: string;
  issueNumber: string;
  volume: string;
  publishedDate: string;
  category: Exclude<MagazineCategory, 'All'>;
  description: string;
  coverImage?: string;
  coverSvgVariant?: 'signal-grid' | 'chronicle-arch';
  coverHeadline: string;
  coverSubheads: string[];
  coverLabel: string;
  issn: string;
  priceLabel: string;
  pageCount: number;
  featured?: boolean;
  coverTone: 'dark-photo' | 'warm-light' | 'ink-monochrome' | 'sand-graphic';
  tableOfContents: Array<{ pageNumber: number; section: string; title: string }>;
  pages: MagazinePage[];
}

export type ReaderTheme = 'paper' | 'ivory' | 'night';
export type ReaderFontFamily = 'serif' | 'sans';
export type ReaderWidth = 'narrow' | 'standard' | 'wide';
export type ReaderSpacing = 'compact' | 'balanced' | 'airy';
export type ReadingMode = 'scroll' | 'book';

export interface ReaderSettings {
  fontSize: number; // 15..24
  fontFamily: ReaderFontFamily;
  lineSpacing: ReaderSpacing;
  readingWidth: ReaderWidth;
  readerTheme: ReaderTheme;
  defaultReadingMode: ReadingMode;
}

export interface ReadingProgressRecord {
  articleId: string;
  percent: number; // 0..100
  scrollPosition: number;
  bookPage?: number;
  lastReadAt: string;
  completed: boolean;
}

export interface MagazineProgressRecord {
  magazineId: string;
  currentPage: number; // 1-indexed
  totalPages: number;
  lastReadAt: string;
  completed: boolean;
}

export interface BookmarkCollection {
  id: string;
  name: string;
  isSystem?: boolean;
}

export interface BookmarkItem {
  id: string;
  type: 'article' | 'magazine' | 'magazine-page';
  targetId: string;
  pageNumber?: number;
  pageTitle?: string;
  collectionIds: string[];
  savedAt: string;
}

export interface SearchFilters {
  query: string;
  type: 'all' | 'article' | 'magazine';
  category: string;
  dateRange: 'any' | '7d' | '30d' | 'archive';
}
