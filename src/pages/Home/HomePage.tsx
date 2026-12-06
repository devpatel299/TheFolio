import React, { useMemo } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Clock, RotateCcw } from 'lucide-react';
import { NEWS_CATEGORIES } from '../../data/articles';
import { useEditorial } from '../../context/EditorialContext';
import { EditorialImage } from '../../components/shared/EditorialImage';
import { MagazineCover } from '../../components/magazines/MagazineCover';
import { formatShortDate } from '../../utils/editorialLogic';
import type { Article } from '../../types/editorial';

export const HomePage: React.FC = () => {
  const {
    articles,
    magazines,
    selectedCategory,
    setSelectedCategory,
    openArticle,
    openMagazine,
    setActiveTab,
    articleProgress,
    isBookmarked,
    toggleBookmark,
    providerLabel,
  } = useEditorial();

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'Top Stories') return articles;
    return articles.filter(
      (a) => a.category === selectedCategory || a.secondaryCategories?.includes(selectedCategory)
    );
  }, [articles, selectedCategory]);

  const leadArticle = filteredArticles[0] ?? articles[0];
  const secondaryFeatured = filteredArticles.slice(1, 3);
  const briefingList = filteredArticles.slice(3, 7);
  const remainingStories = filteredArticles.slice(7);

  const trendingArticles = useMemo(
    () =>
      [...articles]
        .filter((a) => typeof a.trendingRank === 'number')
        .sort((a, b) => (a.trendingRank ?? 99) - (b.trendingRank ?? 99))
        .slice(0, 5),
    [articles]
  );

  const inProgressArticles = useMemo(() => {
    return Object.values(articleProgress)
      .filter((r) => r.percent >= 5 && !r.completed)
      .sort((a, b) => b.lastReadAt.localeCompare(a.lastReadAt))
      .map((record) => ({
        record,
        article: articles.find((a) => a.id === record.articleId),
      }))
      .filter((item): item is { record: typeof item.record; article: Article } => Boolean(item.article))
      .slice(0, 3);
  }, [articleProgress, articles]);

  const completedCount = useMemo(
    () => Object.values(articleProgress).filter((r) => r.completed).length,
    [articleProgress]
  );

  const renderArticleStatus = (articleId: string) => {
    const rec = articleProgress[articleId];
    if (!rec) return null;
    if (rec.completed) {
      return <span className="text-accent font-medium">Read</span>;
    }
    if (rec.percent >= 8) {
      return <span className="text-accent font-medium tabular-nums">{rec.percent}% read</span>;
    }
    return null;
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 lg:pt-8">
      {/* Top Broadsheet Edition Masthead */}
      <section className="pb-5 border-b border-hairline">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="text-xs text-ink-muted tracking-[0.06em] uppercase">
              Sunday, December 6, 2026 · {providerLabel}
            </p>
            <h1 className="mt-1 font-display text-[2rem] sm:text-[2.6rem] lg:text-[3rem] leading-[1.04] tracking-[-0.02em] font-medium text-ink">
              The Sunday Edition
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-ink-muted max-w-[34ch] sm:text-right leading-relaxed">
            Calm, curated dispatches and collectible magazines. Illustrative sample journalism ready for live API wiring.
          </p>
        </div>

        {/* Horizontally scrollable topic navigation */}
        <div
          role="tablist"
          aria-label="News categories"
          className="mt-5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
        >
          {NEWS_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-[13px] whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-ink text-paper font-medium'
                    : 'text-ink-muted hover:text-ink hover:bg-paper-secondary/75'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Continue Reading Bar (appears once user starts reading stories) */}
      {inProgressArticles.length > 0 && (
        <section aria-label="Continue reading" className="py-5 border-b border-hairline">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.09em] text-ink-muted flex items-center gap-2">
              <RotateCcw className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span>Continue Reading</span>
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('bookmarks')}
              className="text-xs text-accent hover:text-ink transition-colors whitespace-nowrap"
            >
              View library
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {inProgressArticles.map(({ article, record }) => (
              <button
                key={article.id}
                type="button"
                onClick={() => openArticle(article)}
                className="text-left p-4 rounded-lg bg-reading border border-hairline hover:border-accent/60 transition-colors flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-[11px] text-ink-muted flex items-center gap-1.5">
                    <span>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{record.percent}% complete</span>
                  </div>
                  <p className="mt-1 font-serif text-base font-medium leading-snug text-ink line-clamp-2">
                    {article.headline}
                  </p>
                </div>
                <div className="w-full h-1 bg-paper-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all"
                    style={{ width: `${record.percent}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Main Two-Column Broadsheet Grid + Contextual Right Rail on XL */}
      <div className="pt-7 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_292px] gap-10 items-start">
        {/* Primary Editorial Column */}
        <div className="min-w-0 space-y-10">
          {filteredArticles.length === 0 ? (
            <div className="py-16 text-center bg-reading border border-hairline rounded-lg px-6">
              <p className="font-display text-2xl text-ink">No dispatches in {selectedCategory} yet</p>
              <p className="mt-2 text-sm text-ink-muted">
                Browse Top Stories or explore our curated magazine archive.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('Top Stories')}
                className="mt-5 px-4 py-2.5 rounded-lg bg-ink text-paper text-xs font-medium"
              >
                Return to Top Stories
              </button>
            </div>
          ) : (
            <>
              {/* TIER 1: Monumental Front-Page Lead Story */}
              {leadArticle && (
                <article className="pb-9 border-b border-hairline">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                    <div className="lg:col-span-7 min-w-0">
                      <button
                        type="button"
                        onClick={() => openArticle(leadArticle)}
                        className="block w-full h-full text-left group focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm overflow-hidden"
                        aria-label={`Read lead story: ${leadArticle.headline}`}
                      >
                        <EditorialImage
                          src={leadArticle.heroImage}
                          alt={leadArticle.heroCaption || leadArticle.headline}
                          fallbackTitle={leadArticle.headline}
                          aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[320px] w-full"
                          className="rounded-md group-hover:[&_img]:scale-[1.02]"
                          loading="eager"
                        />
                      </button>
                    </div>

                    <div className="lg:col-span-5 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-ink-muted">
                          <span className="font-medium text-accent">{leadArticle.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>Lead Dispatch</span>
                          {renderArticleStatus(leadArticle.id) && (
                            <>
                              <span aria-hidden="true">·</span>
                              {renderArticleStatus(leadArticle.id)}
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => openArticle(leadArticle)}
                          className="mt-2.5 text-left group block focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
                        >
                          <h2 className="font-display text-[1.75rem] sm:text-[2.15rem] leading-[1.12] font-medium text-ink group-hover:text-accent transition-colors">
                            {leadArticle.headline}
                          </h2>
                          <p className="mt-3 font-serif text-[15px] sm:text-base leading-relaxed text-ink-muted">
                            {leadArticle.subtitle}
                          </p>
                        </button>
                      </div>

                      <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                        <div className="text-xs text-ink-muted leading-snug min-w-0">
                          <span className="font-medium text-ink">{leadArticle.author.name}</span>
                          {' '}
                          <span className="mx-1" aria-hidden="true">·</span>
                          {' '}
                          <span>{formatShortDate(leadArticle.publishedAt)}</span>
                          {' '}
                          <span className="mx-1" aria-hidden="true">·</span>
                          {' '}
                          <span className="tabular-nums">{leadArticle.readingMinutes} min read</span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark(
                              { type: 'article', targetId: leadArticle.id, collectionIds: ['read-later'] },
                              'story'
                            )
                          }
                          aria-label={
                            isBookmarked('article', leadArticle.id)
                              ? `Remove ${leadArticle.headline} from bookmarks`
                              : `Save ${leadArticle.headline} to bookmarks`
                          }
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-paper-secondary transition-colors shrink-0"
                        >
                          {isBookmarked('article', leadArticle.id) ? (
                            <BookmarkCheck className="w-[18px] h-[18px] text-accent" aria-hidden="true" />
                          ) : (
                            <Bookmark className="w-[18px] h-[18px]" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )}

              {/* TIER 2: Secondary Featured Dispatches (Asymmetric Photo + Editorial Prose) */}
              {secondaryFeatured.length > 0 && (
                <section aria-label="Featured dispatches" className="pb-9 border-b border-hairline">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {secondaryFeatured.map((article) => {
                      const saved = isBookmarked('article', article.id);
                      return (
                        <article key={article.id} className="flex flex-col justify-between">
                          <div>
                            <button
                              type="button"
                              onClick={() => openArticle(article)}
                              className="block w-full text-left group focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
                            >
                              <EditorialImage
                                src={article.heroImage}
                                alt={article.heroCaption || article.headline}
                                fallbackTitle={article.headline}
                                aspectClass="aspect-[16/10]"
                                className="rounded-md group-hover:[&_img]:scale-[1.02]"
                              />
                              <div className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
                                <span className="font-medium text-accent">{article.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="capitalize">{article.format.replace('-', ' ')}</span>
                                {renderArticleStatus(article.id) && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    {renderArticleStatus(article.id)}
                                  </>
                                )}
                              </div>
                              <h3 className="mt-2 font-display text-[1.4rem] leading-[1.18] font-medium text-ink group-hover:text-accent transition-colors">
                                {article.headline}
                              </h3>
                              <p className="mt-2 font-serif text-[15px] leading-relaxed text-ink-muted line-clamp-3">
                                {article.subtitle}
                              </p>
                            </button>
                          </div>

                          <div className="mt-4 pt-3 border-t border-hairline/70 flex items-center justify-between gap-2 text-xs text-ink-muted">
                            <span className="truncate">
                              {article.author.name} · {article.readingMinutes} min read
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                toggleBookmark(
                                  { type: 'article', targetId: article.id, collectionIds: ['read-later'] },
                                  'story'
                                )
                              }
                              aria-label={saved ? `Unsave ${article.headline}` : `Save ${article.headline}`}
                              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-paper-secondary transition-colors"
                            >
                              {saved ? (
                                <BookmarkCheck className="w-4 h-4 text-accent" aria-hidden="true" />
                              ) : (
                                <Bookmark className="w-4 h-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* TIER 3: Compact Text-Led Newspaper Briefings & Visual Feature */}
              {briefingList.length > 0 && (
                <section aria-label="Dispatches and analysis" className="pb-9 border-b border-hairline">
                  <div className="flex items-baseline justify-between mb-5">
                    <h2 className="font-display text-xl sm:text-2xl font-medium text-ink">
                      Dispatches & Analysis
                    </h2>
                    <span className="text-xs text-ink-muted">Curated Desk Selection</span>
                  </div>

                  <div className="divide-y divide-hairline">
                    {briefingList.map((article) => {
                      const saved = isBookmarked('article', article.id);
                      return (
                        <article
                          key={article.id}
                          className="py-5 first:pt-0 last:pb-0 flex items-start justify-between gap-5"
                        >
                          <button
                            type="button"
                            onClick={() => openArticle(article)}
                            className="flex-1 min-w-0 text-left group focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
                          >
                            <div className="flex items-center gap-2 text-xs text-ink-muted">
                              <span className="font-medium text-accent">{article.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{article.format.replace('-', ' ')}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{article.readingMinutes} min read</span>
                              {renderArticleStatus(article.id) && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  {renderArticleStatus(article.id)}
                                </>
                              )}
                            </div>
                            <h3 className="mt-1.5 font-serif text-lg sm:text-[1.28rem] font-medium leading-snug text-ink group-hover:text-accent transition-colors">
                              {article.headline}
                            </h3>
                            <p className="mt-1.5 text-sm text-ink-muted leading-relaxed line-clamp-2">
                              {article.summary}
                            </p>
                            <p className="mt-2 text-xs text-ink-muted">
                              By {article.author.name} · {formatShortDate(article.publishedAt)}
                            </p>
                          </button>

                          {article.heroImage && (
                            <button
                              type="button"
                              onClick={() => openArticle(article)}
                              aria-label={`Open ${article.headline}`}
                              className="hidden sm:block w-28 md:w-36 shrink-0"
                            >
                              <EditorialImage
                                src={article.heroImage}
                                alt={article.headline}
                                aspectClass="aspect-[4/3]"
                                className="rounded"
                              />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              toggleBookmark(
                                { type: 'article', targetId: article.id, collectionIds: ['read-later'] },
                                'story'
                              )
                            }
                            aria-label={saved ? `Unsave ${article.headline}` : `Save ${article.headline}`}
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-paper-secondary transition-colors shrink-0"
                          >
                            {saved ? (
                              <BookmarkCheck className="w-4 h-4 text-accent" aria-hidden="true" />
                            ) : (
                              <Bookmark className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* TIER 4: Horizontal Collectible Magazine Shelf Preview */}
              <section aria-label="Featured digital magazines" className="pb-9 border-b border-hairline">
                <div className="flex items-end justify-between gap-4 mb-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.08em] text-accent font-medium">
                      The Newsstand
                    </p>
                    <h2 className="mt-0.5 font-display text-2xl sm:text-[1.8rem] font-medium text-ink">
                      Collectible Editions
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('magazines')}
                    className="flex items-center gap-1.5 text-xs font-medium text-ink hover:text-accent transition-colors whitespace-nowrap py-2"
                  >
                    <span>Open all magazines</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex gap-5 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
                  {magazines.map((mag) => (
                    <button
                      key={mag.id}
                      type="button"
                      onClick={() => openMagazine(mag)}
                      className="group w-[196px] sm:w-[216px] shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
                    >
                      <div className="transition-transform duration-300 group-hover:-translate-y-1.5">
                        <MagazineCover magazine={mag} size="shelf" />
                      </div>
                      <div className="mt-3">
                        <div className="text-[11px] text-ink-muted">
                          {mag.category} · {mag.issueNumber}
                        </div>
                        <p className="mt-0.5 font-serif text-sm font-medium text-ink group-hover:text-accent transition-colors truncate">
                          {mag.publication}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Remaining Opinion & Feature Headlines */}
              {remainingStories.length > 0 && (
                <section aria-label="More from this edition" className="pb-6">
                  <h2 className="font-display text-xl font-medium text-ink mb-4">
                    Essays & Further Reading
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {remainingStories.map((article) => (
                      <button
                        key={article.id}
                        type="button"
                        onClick={() => openArticle(article)}
                        className="text-left p-5 rounded-lg bg-reading border border-hairline hover:border-accent/60 transition-colors flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="text-xs text-ink-muted">
                            <span className="text-accent font-medium">{article.category}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{article.readingMinutes} min read</span>
                          </div>
                          <h3 className="mt-2 font-serif text-lg font-medium leading-snug text-ink">
                            {article.headline}
                          </h3>
                          <p className="mt-1.5 text-xs text-ink-muted leading-relaxed line-clamp-2">
                            {article.subtitle}
                          </p>
                        </div>
                        <span className="text-xs text-ink-muted">{article.author.name}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        {/* Desktop Contextual Right Column: Trending & Reading Ledger */}
        <aside aria-label="Trending and reading summary" className="space-y-8 xl:sticky xl:top-8">
          {/* Numbered Editorial Trending Index */}
          <div className="pb-6 border-b border-hairline">
            <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted mb-4">
              Most Read Today
            </h2>
            <ol className="space-y-4">
              {trendingArticles.map((article, idx) => (
                <li key={article.id}>
                  <button
                    type="button"
                    onClick={() => openArticle(article)}
                    className="w-full text-left group flex items-start gap-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm"
                  >
                    <span className="font-display text-2xl leading-none text-accent/80 tabular-nums shrink-0 pt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="font-serif text-[15px] leading-snug font-medium text-ink group-hover:text-accent transition-colors">
                        {article.headline}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        {article.category} · {article.readingMinutes} min
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* Quiet Reading Progress Summary */}
          <div className="p-5 rounded-lg bg-reading border border-hairline">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              <Clock className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span>Your Edition Ledger</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <div className="font-display text-3xl text-ink tabular-nums">{completedCount}</div>
                <div className="text-xs text-ink-muted mt-0.5">Finished stories</div>
              </div>
              <div>
                <div className="font-display text-3xl text-ink tabular-nums">
                  {inProgressArticles.length}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">In progress</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('bookmarks')}
              className="mt-5 w-full py-2.5 px-3 rounded-lg border border-hairline text-xs font-medium text-ink hover:bg-paper-secondary transition-colors"
            >
              Open Reading Library
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
