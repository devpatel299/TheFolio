import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, BookOpen, Clock, FileText, Search, Trash2, X } from 'lucide-react';
import { NEWS_CATEGORIES, TRENDING_TOPICS } from '../../data/articles';
import { useEditorial } from '../../context/EditorialContext';
import { formatShortDate, searchEditorialCatalog } from '../../utils/editorialLogic';
import type { SearchFilters } from '../../types/editorial';

export const SearchOverlay: React.FC = () => {
  const {
    articles,
    magazines,
    closeSearch,
    searchInitialQuery,
    openArticle,
    openMagazine,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
  } = useEditorial();

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState(searchInitialQuery);
  const [contentType, setContentType] = useState<SearchFilters['type']>('all');
  const [category, setCategory] = useState<string>('All');
  const [dateRange, setDateRange] = useState<SearchFilters['dateRange']>('any');

  useEffect(() => {
    setQuery(searchInitialQuery);
  }, [searchInitialQuery]);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeSearch]);

  const results = useMemo(
    () =>
      searchEditorialCatalog(articles, magazines, {
        query,
        type: contentType,
        category,
        dateRange,
      }),
    [articles, magazines, query, contentType, category, dateRange]
  );

  // Dynamic live search suggestions while typing
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const pool = new Set<string>();
    for (const a of articles) {
      if (a.author.name.toLowerCase().includes(q)) pool.add(a.author.name);
      for (const t of a.tags) {
        if (t.toLowerCase().includes(q)) pool.add(t);
      }
    }
    for (const m of magazines) {
      if (m.publication.toLowerCase().includes(q)) pool.add(m.publication);
    }
    return Array.from(pool).slice(0, 5);
  }, [articles, magazines, query]);

  const totalCount = results.articles.length + results.magazines.length;
  const hasActiveFilter = query.trim().length > 0 || contentType !== 'all' || category !== 'All' || dateRange !== 'any';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      addRecentSearch(query.trim());
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Search The Folio"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 h-[100dvh] max-h-[100dvh] overflow-hidden z-50 bg-paper text-ink flex flex-col paper-grain"
    >
      {/* Android-Style Top Search App Bar */}
      <form
        onSubmit={handleSubmit}
        className="px-3 sm:px-6 py-2.5 border-b border-hairline bg-paper flex items-center gap-2 shrink-0"
      >
        <button
          type="button"
          onClick={closeSearch}
          aria-label="Close search"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-paper-secondary transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 pointer-events-none" aria-hidden="true" />
          <label htmlFor="folio-search-input" className="sr-only">
            Search headlines, topics, authors, or magazines
          </label>
          <input
            ref={inputRef}
            id="folio-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headlines, authors, topics, or magazines…"
            className="w-full h-[44px] pl-10 pr-10 rounded-lg bg-reading border border-hairline text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="absolute right-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-ink-muted hover:text-ink"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {/* Filter Bar (Type, Category, Date Range) */}
      <div className="px-4 sm:px-6 py-3 border-b border-hairline bg-paper-secondary/45 flex flex-wrap items-center gap-3 shrink-0">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-paper border border-hairline">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'article', label: 'Articles' },
              { id: 'magazine', label: 'Magazines' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setContentType(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors ${
                contentType === item.id
                  ? 'bg-ink text-paper font-medium'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-1.5 text-xs text-ink-muted">
          <span className="sr-only">Filter by category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Category filter"
            className="h-[36px] px-3 rounded-lg bg-reading border border-hairline text-xs text-ink"
          >
            <option value="All">All categories</option>
            {NEWS_CATEGORIES.filter((c) => c !== 'Top Stories').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="Architecture">Architecture</option>
            <option value="Travel">Travel</option>
            <option value="Current Affairs">Current Affairs</option>
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-xs text-ink-muted">
          <span className="sr-only">Filter by date</span>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as SearchFilters['dateRange'])}
            aria-label="Date range filter"
            className="h-[36px] px-3 rounded-lg bg-reading border border-hairline text-xs text-ink"
          >
            <option value="any">Any date</option>
            <option value="7d">Past 7 days</option>
            <option value="30d">Past 30 days</option>
            <option value="archive">Archive</option>
          </select>
        </label>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setContentType('all');
              setCategory('All');
              setDateRange('any');
            }}
            className="text-xs text-accent hover:text-ink ml-auto whitespace-nowrap"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Scrollable Search Content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y editorial-scroll px-4 sm:px-6 py-6">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Live Suggestions while typing */}
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                Suggestions
              </span>
              {suggestions.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => {
                    setQuery(sug);
                    addRecentSearch(sug);
                  }}
                  className="px-3 py-1 rounded-lg bg-reading border border-hairline text-xs text-ink hover:border-accent"
                >
                  {sug}
                </button>
              ))}
            </div>
          )}

          {/* Idle State: Recent & Trending Searches */}
          {!hasActiveFilter ? (
            <div className="space-y-8">
              {recentSearches.length > 0 && (
                <section aria-label="Recent searches">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.09em] text-ink-muted">
                      Recent Searches
                    </h2>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-xs text-accent hover:text-ink flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Clear history</span>
                    </button>
                  </div>
                  <div className="divide-y divide-hairline border-y border-hairline">
                    {recentSearches.map((term) => (
                      <div key={term} className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setQuery(term)}
                          className="flex-1 py-3 text-left text-sm text-ink hover:text-accent flex items-center gap-2.5"
                        >
                          <Clock className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
                          <span>{term}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeRecentSearch(term)}
                          aria-label={`Remove ${term} from recent searches`}
                          className="min-w-[38px] min-h-[38px] flex items-center justify-center text-ink-muted hover:text-ink"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section aria-label="Trending searches">
                <h2 className="text-xs font-semibold uppercase tracking-[0.09em] text-ink-muted mb-3">
                  Trending Searches
                </h2>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setQuery(topic);
                        addRecentSearch(topic);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-reading border border-hairline text-xs text-ink hover:border-accent transition-colors"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            /* Live Results */
            <div className="space-y-8">
              <p className="text-xs text-ink-muted tabular-nums">
                {totalCount} {totalCount === 1 ? 'result' : 'results'} found
                {query.trim() ? ` for “${query.trim()}”` : ''}
              </p>

              {totalCount === 0 ? (
                <div className="py-12 text-center rounded-lg bg-reading border border-hairline px-6">
                  <p className="font-display text-2xl text-ink">No matching stories or issues</p>
                  <p className="mt-2 text-sm text-ink-muted">
                    Try broadening your keywords or resetting category and date filters.
                  </p>
                </div>
              ) : (
                <>
                  {results.magazines.length > 0 && (
                    <section aria-label="Matching magazines" className="space-y-3">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.09em] text-ink-muted flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                        <span>Magazines ({results.magazines.length})</span>
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {results.magazines.map((mag) => (
                          <button
                            key={mag.id}
                            type="button"
                            onClick={() => {
                              if (query.trim()) addRecentSearch(query.trim());
                              closeSearch();
                              openMagazine(mag);
                            }}
                            className="p-4 rounded-lg bg-reading border border-hairline hover:border-accent text-left transition-colors"
                          >
                            <div className="text-[11px] text-accent font-medium">
                              {mag.category} · {mag.issueNumber} · {mag.pageCount} pages
                            </div>
                            <div className="mt-1 font-display text-lg font-medium text-ink">
                              {mag.publication} — {mag.coverHeadline}
                            </div>
                            <p className="mt-1 text-xs text-ink-muted line-clamp-2">
                              {mag.description}
                            </p>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {results.articles.length > 0 && (
                    <section aria-label="Matching articles" className="space-y-3">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.09em] text-ink-muted flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                        <span>Articles ({results.articles.length})</span>
                      </h2>
                      <div className="divide-y divide-hairline border-t border-hairline">
                        {results.articles.map((article) => (
                          <button
                            key={article.id}
                            type="button"
                            onClick={() => {
                              if (query.trim()) addRecentSearch(query.trim());
                              closeSearch();
                              openArticle(article);
                            }}
                            className="w-full py-4 text-left group block"
                          >
                            <div className="text-xs text-ink-muted">
                              <span className="text-accent font-medium">{article.category}</span>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{article.author.name}</span>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{formatShortDate(article.publishedAt)}</span>
                            </div>
                            <h3 className="mt-1 font-serif text-lg font-medium text-ink group-hover:text-accent transition-colors">
                              {article.headline}
                            </h3>
                            <p className="mt-1 text-xs text-ink-muted line-clamp-2">
                              {article.summary}
                            </p>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
