import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { NEWS_CATEGORIES, TRENDING_TOPICS } from '../../data/articles';
import { useEditorial } from '../../context/EditorialContext';
import { EditorialImage } from '../../components/shared/EditorialImage';
import { MagazineCover } from '../../components/magazines/MagazineCover';
import { formatShortDate } from '../../utils/editorialLogic';
import type { NewsCategory } from '../../types/editorial';

export const DiscoverPage: React.FC = () => {
  const { articles, magazines, openArticle, openMagazine, openSearch, setActiveTab } = useEditorial();
  const [topicFilter, setTopicFilter] = useState<NewsCategory>('Top Stories');

  const editorsPicks = useMemo(() => articles.filter((a) => a.editorsPick), [articles]);
  const specialReports = useMemo(
    () =>
      articles.filter(
        (a) =>
          (a.format === 'longform' || a.format === 'investigative' || a.format === 'photo-essay') &&
          (topicFilter === 'Top Stories' ||
            a.category === topicFilter ||
            a.secondaryCategories?.includes(topicFilter))
      ),
    [articles, topicFilter]
  );

  const mostRead = useMemo(
    () =>
      [...articles]
        .sort((a, b) => (a.trendingRank ?? 99) - (b.trendingRank ?? 99))
        .slice(0, 5),
    [articles]
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 lg:pt-8 space-y-10">
      {/* Header & Direct Discovery Search */}
      <header className="pb-6 border-b border-hairline">
        <p className="text-xs uppercase tracking-[0.09em] text-accent font-medium">
          Curated Discovery
        </p>
        <div className="mt-1 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-display text-[2.1rem] sm:text-[2.75rem] leading-[1.04] font-medium text-ink">
            Explore Ideas & Reports
          </h1>
          <button
            type="button"
            onClick={() => openSearch()}
            className="w-full md:w-[320px] px-4 py-2.5 min-h-[44px] rounded-lg bg-reading border border-hairline hover:border-accent/60 text-left text-sm text-ink-muted flex items-center gap-2.5 transition-colors"
            aria-label="Search topics, authors, or magazines"
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Search headlines, authors, or issues…</span>
          </button>
        </div>

        {/* Interactive Trending Topics Strip */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <span className="text-[11px] uppercase tracking-[0.08em] text-ink-muted shrink-0 mr-1">
            Trending Topics
          </span>
          {TRENDING_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => openSearch(topic)}
              className="px-3 py-1.5 min-h-[38px] rounded-lg border border-hairline bg-reading/70 hover:bg-paper-secondary text-xs text-ink whitespace-nowrap shrink-0 transition-colors"
            >
              {topic}
            </button>
          ))}
        </div>
      </header>

      {/* Editors' Picks Asymmetric Showcase */}
      <section aria-label="Editors' picks" className="pb-9 border-b border-hairline">
        <div className="flex items-baseline justify-between mb-5">
          <h2 className="font-display text-2xl font-medium text-ink">Editors’ Picks</h2>
          <span className="text-xs text-ink-muted">Selected for depth & craft</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {editorsPicks[0] && (
            <button
              type="button"
              onClick={() => openArticle(editorsPicks[0])}
              className="lg:col-span-7 text-left group bg-reading border border-hairline rounded-lg overflow-hidden flex flex-col justify-between hover:border-accent/60 transition-colors"
            >
              <EditorialImage
                src={editorsPicks[0].heroImage}
                alt={editorsPicks[0].headline}
                aspectClass="aspect-[16/9]"
                className="group-hover:[&_img]:scale-[1.02]"
              />
              <div className="p-5 sm:p-6">
                <div className="text-xs text-ink-muted">
                  <span className="text-accent font-medium">{editorsPicks[0].category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{editorsPicks[0].readingMinutes} min read</span>
                </div>
                <h3 className="mt-2 font-display text-2xl sm:text-[1.85rem] leading-[1.12] font-medium text-ink group-hover:text-accent transition-colors">
                  {editorsPicks[0].headline}
                </h3>
                <p className="mt-2 font-serif text-sm sm:text-[15px] leading-relaxed text-ink-muted">
                  {editorsPicks[0].subtitle}
                </p>
                <p className="mt-4 text-xs text-ink-muted">
                  {editorsPicks[0].author.name} · {formatShortDate(editorsPicks[0].publishedAt)}
                </p>
              </div>
            </button>
          )}

          <div className="lg:col-span-5 divide-y divide-hairline border-t lg:border-t-0 border-hairline">
            {editorsPicks.slice(1, 5).map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => openArticle(article)}
                className="w-full py-4 first:pt-0 last:pb-0 text-left group flex flex-col gap-1.5"
              >
                <span className="text-xs text-ink-muted">
                  <span className="text-accent font-medium">{article.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="capitalize">{article.format.replace('-', ' ')}</span>
                </span>
                <h3 className="font-serif text-lg font-medium leading-snug text-ink group-hover:text-accent transition-colors">
                  {article.headline}
                </h3>
                <p className="text-xs text-ink-muted">
                  {article.author.name} · {article.readingMinutes} min read
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Special Reports & Long-Form Journalism with Working Category Filter */}
      <section aria-label="Special reports and long-form journalism" className="pb-9 border-b border-hairline">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-medium text-ink">
              Special Reports & Long-Form
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              Investigative features, documentary photo essays, and deep reporting
            </p>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {NEWS_CATEGORIES.slice(0, 7).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTopicFilter(cat)}
                className={`px-3 py-1.5 min-h-[38px] rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors ${
                  topicFilter === cat
                    ? 'bg-ink text-paper font-medium'
                    : 'text-ink-muted hover:text-ink hover:bg-paper-secondary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {specialReports.length === 0 ? (
          <div className="py-10 text-center rounded-lg bg-reading border border-hairline px-5">
            <p className="font-serif text-base text-ink">
              No long-form special reports filed under {topicFilter} yet.
            </p>
            <button
              type="button"
              onClick={() => setTopicFilter('Top Stories')}
              className="mt-3 px-4 py-2 rounded-lg bg-ink text-paper text-xs font-medium"
            >
              Show all reports
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {specialReports.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => openArticle(article)}
                className="text-left group flex flex-col justify-between bg-reading border border-hairline rounded-lg p-5 hover:border-accent/60 transition-colors"
              >
                <div>
                  {article.heroImage && (
                    <EditorialImage
                      src={article.heroImage}
                      alt={article.headline}
                      aspectClass="aspect-[16/10]"
                      className="rounded mb-4 group-hover:[&_img]:scale-[1.02]"
                    />
                  )}
                  <div className="text-xs text-ink-muted">
                    <span className="text-accent font-medium">{article.category}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="capitalize">{article.format.replace('-', ' ')}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl leading-snug font-medium text-ink group-hover:text-accent transition-colors">
                    {article.headline}
                  </h3>
                  <p className="mt-2 font-serif text-sm text-ink-muted leading-relaxed line-clamp-3">
                    {article.summary}
                  </p>
                </div>
                <p className="mt-4 pt-3 border-t border-hairline text-xs text-ink-muted">
                  {article.author.name} · {article.readingMinutes} min read
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Split: Recommended Magazines + Most-Read Index */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-8">
        <div className="lg:col-span-7">
          <div className="flex items-end justify-between mb-5">
            <h2 className="font-display text-2xl font-medium text-ink">Recommended Magazines</h2>
            <button
              type="button"
              onClick={() => setActiveTab('magazines')}
              className="text-xs font-medium text-ink hover:text-accent flex items-center gap-1 whitespace-nowrap"
            >
              <span>All issues</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {magazines.slice(0, 3).map((mag) => (
              <button
                key={mag.id}
                type="button"
                onClick={() => openMagazine(mag)}
                className="text-left group"
              >
                <div className="transition-transform duration-300 group-hover:-translate-y-1">
                  <MagazineCover magazine={mag} size="shelf" />
                </div>
                <p className="mt-2.5 text-xs font-medium text-ink group-hover:text-accent truncate">
                  {mag.publication}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {mag.issueNumber} · {mag.pageCount} pages
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-medium text-ink mb-5">Most-Read Index</h2>
          <ol className="divide-y divide-hairline">
            {mostRead.map((article, idx) => (
              <li key={article.id} className="py-3.5 first:pt-0">
                <button
                  type="button"
                  onClick={() => openArticle(article)}
                  className="w-full text-left flex items-start gap-3.5 group"
                >
                  <span className="font-display text-xl text-accent tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="font-serif text-sm sm:text-[15px] font-medium leading-snug text-ink group-hover:text-accent transition-colors">
                      {article.headline}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {article.author.name} · {article.category}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
