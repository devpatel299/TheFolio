import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, BookOpen } from 'lucide-react';
import { MAGAZINE_CATEGORIES } from '../../data/magazines';
import { useEditorial } from '../../context/EditorialContext';
import { MagazineCover } from '../../components/magazines/MagazineCover';
import type { MagazineCategory } from '../../types/editorial';

export const MagazinesPage: React.FC = () => {
  const {
    magazines,
    openMagazine,
    magazineProgress,
    isBookmarked,
    toggleBookmark,
  } = useEditorial();

  const [selectedCategory, setSelectedCategory] = useState<MagazineCategory>('All');

  const featuredIssues = useMemo(
    () => magazines.filter((m) => m.featured),
    [magazines]
  );

  const filteredIssues = useMemo(() => {
    if (selectedCategory === 'All') return magazines;
    return magazines.filter((m) => m.category === selectedCategory);
  }, [magazines, selectedCategory]);

  const getReadingLabel = (magId: string, totalPages: number) => {
    const rec = magazineProgress[magId];
    if (!rec) return `${totalPages} pages · Unread`;
    if (rec.completed) return `${totalPages} pages · Finished`;
    return `Page ${rec.currentPage} of ${totalPages}`;
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 lg:pt-8 space-y-10">
      {/* Newsstand Header */}
      <header className="pb-5 border-b border-hairline">
        <p className="text-xs uppercase tracking-[0.09em] text-accent font-medium">
          Digital Newsstand
        </p>
        <div className="mt-1 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <h1 className="font-display text-[2.1rem] sm:text-[2.75rem] leading-[1.04] font-medium text-ink">
            Magazines & Monographs
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted max-w-[38ch] leading-relaxed">
            Tap any issue to open the tactile spread reader. Drag corners, swipe, or use arrow keys to turn pages.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Magazine categories"
          className="mt-5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {MAGAZINE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-ink text-paper font-medium'
                    : 'text-ink-muted hover:text-ink hover:bg-paper-secondary/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </header>

      {/* Featured Horizontal Collector's Shelf (shown on All view) */}
      {selectedCategory === 'All' && (
        <section aria-label="Featured collector editions" className="pb-9 border-b border-hairline">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-medium text-ink">
              Featured Winter Shelf
            </h2>
            <span className="text-xs text-ink-muted">Curated Print-First Issues</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredIssues.map((mag) => {
              const saved = isBookmarked('magazine', mag.id);
              const progress = magazineProgress[mag.id];
              return (
                <article
                  key={mag.id}
                  className="flex flex-col justify-between bg-reading border border-hairline rounded-lg p-5"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => openMagazine(mag)}
                      aria-label={`Open ${mag.publication} ${mag.issueNumber}`}
                      className="block w-full group focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
                    >
                      <div className="transition-transform duration-300 group-hover:-translate-y-1.5">
                        <MagazineCover magazine={mag} size="grid" />
                      </div>
                    </button>

                    <div className="mt-4 flex items-center justify-between gap-2 text-xs text-ink-muted">
                      <span className="font-medium text-accent">{mag.category}</span>
                      <span className="tabular-nums">{getReadingLabel(mag.id, mag.pageCount)}</span>
                    </div>

                    <h3 className="mt-1.5 font-display text-xl font-medium text-ink">
                      {mag.publication} · {mag.issueNumber}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {mag.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-hairline flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openMagazine(mag)}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-ink text-paper text-xs font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{progress && progress.currentPage > 1 ? `Resume p.${progress.currentPage}` : 'Open Issue'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark(
                          { type: 'magazine', targetId: mag.id, collectionIds: ['favorites'] },
                          mag.publication
                        )
                      }
                      aria-label={saved ? `Unsave ${mag.publication}` : `Save ${mag.publication}`}
                      className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-lg border border-hairline text-ink-muted hover:text-ink hover:bg-paper-secondary transition-colors"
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

      {/* Full Responsive Magazine Catalog Grid */}
      <section aria-label="All magazine issues" className="pb-8">
        <div className="flex items-baseline justify-between mb-5">
          <h2 className="font-display text-xl sm:text-2xl font-medium text-ink">
            {selectedCategory === 'All' ? 'Complete Newsstand Archive' : `${selectedCategory} Editions`}
          </h2>
          <span className="text-xs text-ink-muted tabular-nums">
            {filteredIssues.length} {filteredIssues.length === 1 ? 'issue' : 'issues'}
          </span>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="py-14 text-center rounded-lg bg-reading border border-hairline px-6">
            <p className="font-display text-2xl text-ink">No issues in {selectedCategory} yet</p>
            <p className="mt-2 text-sm text-ink-muted">
              Explore all available winter publications in the archive.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-5 px-4 py-2.5 rounded-lg bg-ink text-paper text-xs font-medium"
            >
              Show all issues
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
            {filteredIssues.map((mag) => {
              const saved = isBookmarked('magazine', mag.id);
              const progress = magazineProgress[mag.id];
              const pct = progress ? Math.round((progress.currentPage / mag.pageCount) * 100) : 0;

              return (
                <article key={mag.id} className="flex flex-col justify-between">
                  <div>
                    <button
                      type="button"
                      onClick={() => openMagazine(mag)}
                      className="block w-full group text-left focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
                      aria-label={`Read ${mag.publication} ${mag.issueNumber}`}
                    >
                      <div className="transition-transform duration-300 group-hover:-translate-y-1.5">
                        <MagazineCover magazine={mag} size="grid" />
                      </div>
                      <div className="mt-3.5 text-xs text-ink-muted">
                        <span className="font-medium text-accent">{mag.category}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{mag.publishedDate}</span>
                      </div>
                      <h3 className="mt-1 font-serif text-base font-medium text-ink group-hover:text-accent transition-colors">
                        {mag.publication} ({mag.issueNumber})
                      </h3>
                      <p className="mt-1 text-xs text-ink-muted line-clamp-2 leading-relaxed">
                        {mag.description}
                      </p>
                    </button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-hairline/70 flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] text-ink-muted tabular-nums">
                        {getReadingLabel(mag.id, mag.pageCount)}
                      </span>
                      {pct > 0 && (
                        <div className="mt-1 h-1 w-full bg-paper-secondary rounded-full overflow-hidden">
                          <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark(
                          { type: 'magazine', targetId: mag.id, collectionIds: ['favorites'] },
                          mag.publication
                        )
                      }
                      aria-label={saved ? `Unsave ${mag.publication}` : `Save ${mag.publication}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-paper-secondary transition-colors"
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
        )}
      </section>
    </div>
  );
};
