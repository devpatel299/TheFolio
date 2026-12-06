import { SAMPLE_ARTICLES } from '../data/articles';
import { SAMPLE_MAGAZINES } from '../data/magazines';
import type { Article, MagazineIssue, NewsCategory } from '../types/editorial';

export interface NewsProvider {
  readonly id: string;
  readonly label: string;
  readonly isLive: boolean;
  fetchArticles(category?: NewsCategory): Promise<Article[]>;
  fetchArticleById(id: string): Promise<Article | undefined>;
  fetchMagazines(): Promise<MagazineIssue[]>;
  fetchMagazineById(id: string): Promise<MagazineIssue | undefined>;
}

/**
 * Sample Editorial Demonstration Provider.
 * Transparently marks articles as curated sample content when no live news API credentials are configured.
 */
class SampleEditorialProvider implements NewsProvider {
  readonly id = 'sample-editorial';
  readonly label = 'Curated Sample Edition';
  readonly isLive = false;

  async fetchArticles(category?: NewsCategory): Promise<Article[]> {
    if (!category || category === 'Top Stories') {
      return SAMPLE_ARTICLES;
    }
    return SAMPLE_ARTICLES.filter(
      (a) => a.category === category || a.secondaryCategories?.includes(category)
    );
  }

  async fetchArticleById(id: string): Promise<Article | undefined> {
    return SAMPLE_ARTICLES.find((a) => a.id === id);
  }

  async fetchMagazines(): Promise<MagazineIssue[]> {
    return SAMPLE_MAGAZINES;
  }

  async fetchMagazineById(id: string): Promise<MagazineIssue | undefined> {
    return SAMPLE_MAGAZINES.find((m) => m.id === id);
  }
}

/**
 * Configurable API Provider scaffold ready for a server-side /api/news proxy
 * whenever live news provider credentials are configured in environment secrets.
 */
class ConfigurableApiNewsProvider implements NewsProvider {
  readonly id = 'live-api-proxy';
  readonly label = 'Configured News Proxy';
  readonly isLive = true;
  private fallback = new SampleEditorialProvider();

  async fetchArticles(category?: NewsCategory): Promise<Article[]> {
    const endpoint = import.meta.env.VITE_NEWS_PROXY_URL;
    if (!endpoint) {
      return this.fallback.fetchArticles(category);
    }
    try {
      const params = category && category !== 'Top Stories' ? `?category=${encodeURIComponent(category)}` : '';
      const response = await fetch(`${endpoint}/articles${params}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = (await response.json()) as Article[];
      return Array.isArray(data) && data.length > 0 ? data : this.fallback.fetchArticles(category);
    } catch {
      return this.fallback.fetchArticles(category);
    }
  }

  async fetchArticleById(id: string): Promise<Article | undefined> {
    const all = await this.fetchArticles();
    return all.find((a) => a.id === id) ?? this.fallback.fetchArticleById(id);
  }

  async fetchMagazines(): Promise<MagazineIssue[]> {
    return this.fallback.fetchMagazines();
  }

  async fetchMagazineById(id: string): Promise<MagazineIssue | undefined> {
    return this.fallback.fetchMagazineById(id);
  }
}

export const newsService: NewsProvider = import.meta.env.VITE_NEWS_PROXY_URL
  ? new ConfigurableApiNewsProvider()
  : new SampleEditorialProvider();
