import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, Clock, FolderPlus, Trash2 } from 'lucide-react';
import { useEditorial } from '../../context/EditorialContext';
import { formatShortDate } from '../../utils/editorialLogic';

export const BookmarksPage: React.FC = () => {
  const {
    articles,
    magazines,
    bookmarks,
    collections,
    articleProgress,
    magazineProgress,
    openArticle,
    openMagazine,
    toggleBookmark,
    createCollection,
    deleteCollection,
    setActiveTab,
  } = useEditorial();

  const [viewMode, setViewMode] = useState<'saved' | 'history'>('saved');
  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [formError, setFormError] = useState('');

  const filteredBookmarks = useMemo(() => {
    if (selectedCollection === 'all') return bookmarks;
    return bookmarks.filter((b) => b.collectionIds.includes(selectedCollection));
  }, [bookmarks, selectedCollection]);

  const readingHistoryArticles = useMemo(() => {
    return Object.values(articleProgress)
      .sort((a, b) => b.lastReadAt.localeCompare(a.lastReadAt))
      .map((rec) => ({
        record: rec,
        article: articles.find((a) => a.id === rec.articleId),
      }))
      .filter((x) => Boolean(x.article));
  }, [articleProgress, articles]);

  const readingHistoryMagazines = useMemo(() => {
    return Object.values(magazineProgress)
      .sort((a, b) => b.lastReadAt.localeCompare(a.lastReadAt))
      .map((rec) => ({
        record: rec,
        magazine: magazines.find((m) => m.id === rec.magazineId),
      }))
      .filter((x) => Boolean(x.magazine));
  }, [magazineProgress, magazines]);

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCollectionName.trim();
    if (!trimmed) {
      setFormError('Please enter a collection name.');
      return;
    }
    if (collections.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setFormError('A collection with this name already exists.');
      return;
    }
    const created = createCollection(trimmed);
    if (created) {
      setNewCollectionName('');
      setFormError('');
      setSelectedCollection(created.id);
    }
  };

  return (
    <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 lg:pt-8 space-y-8">
      <header className="pb-5 border-b border-hairline">
        <p className="text-xs uppercase tracking-[0.09em] text-accent font-medium">
          Personal Archive
        </p>
        <div className="mt-1 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="font-display text-[2.1rem] sm:text-[2.75rem] leading-[1.04] font-medium text-ink">
            Reading Library
          </h1>

          {/* Segmented View Toggle */}
          <div className="inline-flex p-1 rounded-lg bg-paper-secondary border border-hairline self-start">
            <button
              type="button"
              onClick={() => setViewMode('saved')}
              className={`px-4 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                viewMode === 'saved' ? 'bg-ink text-paper' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Saved Items ({bookmarks.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('history')}
              className={`px-4 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                viewMode === 'history' ? 'bg-ink text-paper' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Reading Progress ({readingHistoryArticles.length + readingHistoryMagazines.length})
            </button>
          </div>
        </div>
      </header>

      {viewMode === 'saved' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-8 items-start">
          {/* Collections Sidebar / Top Strip */}
          <aside aria-label="Reading collections" className="space-y-5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.09em] text-ink-muted mb-3">
                Collections
              </h2>
              <div className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedCollection('all')}
                  className={`px-3 py-2 min-h-[40px] rounded-lg text-xs text-left flex items-center justify-between gap-2 whitespace-nowrap shrink-0 transition-colors ${
                    selectedCollection === 'all'
                      ? 'bg-ink text-paper font-medium'
                      : 'text-ink-muted hover:text-ink hover:bg-paper-secondary/70'
                  }`}
                >
                  <span>All Saved</span>
                  <span className="tabular-nums opacity-80">{bookmarks.length}</span>
                </button>

                {collections.map((col) => {
                  const count = bookmarks.filter((b) => b.collectionIds.includes(col.id)).length;
                  const active = selectedCollection === col.id;
                  return (
                    <div key={col.id} className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedCollection(col.id)}
                        className={`flex-1 px-3 py-2 min-h-[40px] rounded-lg text-xs text-left flex items-center justify-between gap-2 whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-ink text-paper font-medium'
                            : 'text-ink-muted hover:text-ink hover:bg-paper-secondary/70'
                        }`}
                      >
                        <span>{col.name}</span>
                        <span className="tabular-nums opacity-80">{count}</span>
                      </button>
                      {!col.isSystem && (
                        <button
                          type="button"
                          onClick={() => {
                            deleteCollection(col.id);
                            if (selectedCollection === col.id) setSelectedCollection('all');
                          }}
                          aria-label={`Delete collection ${col.name}`}
                          className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-ink-muted hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Create Custom Personal Collection */}
            <form
              onSubmit={handleCreateCollection}
              className="p-4 rounded-lg bg-reading border border-hairline space-y-2.5"
            >
              <label
                htmlFor="new-collection-input"
                className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted flex items-center gap-1.5"
              >
                <FolderPlus className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>New Collection</span>
              </label>
              <input
                id="new-collection-input"
                type="text"
                value={newCollectionName}
                onChange={(e) => {
                  setNewCollectionName(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="e.g. Architecture Notes"
                className="w-full h-[38px] px-3 rounded-lg bg-paper border border-hairline text-xs text-ink placeholder:text-ink-muted"
              />
              {formError && <p className="text-[11px] text-red-700 dark:text-red-400">{formError}</p>}
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-ink text-paper text-xs font-medium hover:opacity-90 transition-opacity"
              >
                Add Collection
              </button>
            </form>
          </aside>

          {/* Saved Items List */}
          <section aria-label="Saved reading items" className="min-w-0">
            {filteredBookmarks.length === 0 ? (
              <div className="py-16 px-6 text-center rounded-lg bg-reading border border-hairline">
                <Bookmark className="w-7 h-7 text-accent/70 mx-auto mb-3" aria-hidden="true" />
                <h2 className="font-display text-2xl text-ink">Your shelf is quiet</h2>
                <p className="mt-2 text-sm text-ink-muted max-w-[38ch] mx-auto">
                  Bookmark any story, full magazine edition, or individual magazine page to build your personal reference library.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('home')}
                    className="px-4 py-2.5 rounded-lg bg-ink text-paper text-xs font-medium"
                  >
                    Browse Front Page
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('magazines')}
                    className="px-4 py-2.5 rounded-lg border border-hairline text-xs font-medium text-ink hover:bg-paper-secondary"
                  >
                    Explore Magazines
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-hairline border-t border-hairline">
                {filteredBookmarks.map((item) => {
                  if (item.type === 'article') {
                    const article = articles.find((a) => a.id === item.targetId);
                    if (!article) return null;
                    const progress = articleProgress[article.id];
                    return (
                      <article
                        key={item.id}
                        className="py-5 flex items-start justify-between gap-4"
                      >
                        <button
                          type="button"
                          onClick={() => openArticle(article)}
                          className="flex-1 min-w-0 text-left group"
                        >
                          <div className="text-xs text-ink-muted">
                            <span className="text-accent font-medium">Article · {article.category}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{article.readingMinutes} min read</span>
                            {progress && (
                              <>
                                <span className="mx-1.5" aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {progress.completed ? 'Read' : `${progress.percent}% read`}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="mt-1 font-serif text-lg font-medium text-ink group-hover:text-accent transition-colors">
                            {article.headline}
                          </h3>
                          <p className="mt-1 text-xs text-ink-muted">
                            {article.author.name} · Saved {formatShortDate(item.savedAt)}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark(
                              { type: 'article', targetId: article.id, collectionIds: item.collectionIds },
                              'story'
                            )
                          }
                          aria-label={`Remove ${article.headline} from bookmarks`}
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-ink-muted hover:text-red-700 hover:bg-paper-secondary"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </article>
                    );
                  }

                  const mag = magazines.find((m) => m.id === item.targetId);
                  if (!mag) return null;
                  return (
                    <article
                      key={item.id}
                      className="py-5 flex items-start justify-between gap-4"
                    >
                      <button
                        type="button"
                        onClick={() => openMagazine(mag, item.pageNumber)}
                        className="flex-1 min-w-0 text-left group"
                      >
                        <div className="text-xs text-ink-muted flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                          <span className="text-accent font-medium">
                            {item.type === 'magazine-page'
                              ? `Saved Magazine Page · p.${item.pageNumber}`
                              : `Magazine Issue · ${mag.issueNumber}`}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-lg font-medium text-ink group-hover:text-accent transition-colors">
                          {mag.publication} ({mag.issueNumber})
                          {item.pageTitle ? ` — ${item.pageTitle}` : ''}
                        </h3>
                        <p className="mt-1 text-xs text-ink-muted">
                          {mag.category} · Saved {formatShortDate(item.savedAt)}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleBookmark(
                            {
                              type: item.type,
                              targetId: item.targetId,
                              pageNumber: item.pageNumber,
                              pageTitle: item.pageTitle,
                              collectionIds: item.collectionIds,
                            },
                            mag.publication
                          )
                        }
                        aria-label={`Remove ${mag.publication} bookmark`}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-ink-muted hover:text-red-700 hover:bg-paper-secondary"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* Reading Progress & History View */
        <div className="space-y-10 pb-8">
          {readingHistoryArticles.length === 0 && readingHistoryMagazines.length === 0 ? (
            <div className="py-16 px-6 text-center rounded-lg bg-reading border border-hairline">
              <Clock className="w-7 h-7 text-accent/70 mx-auto mb-3" aria-hidden="true" />
              <h2 className="font-display text-2xl text-ink">No reading history recorded yet</h2>
              <p className="mt-2 text-sm text-ink-muted">
                As you read articles and magazines, your exact scroll depth and page position will be preserved here.
              </p>
            </div>
          ) : (
            <>
              {readingHistoryArticles.length > 0 && (
                <section aria-label="Article reading progress">
                  <h2 className="font-display text-xl font-medium text-ink mb-4">
                    Articles Started & Completed
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {readingHistoryArticles.map(({ article, record }) => {
                      if (!article) return null;
                      return (
                        <button
                          key={article.id}
                          type="button"
                          onClick={() => openArticle(article)}
                          className="text-left p-5 rounded-lg bg-reading border border-hairline hover:border-accent transition-colors space-y-3"
                        >
                          <div className="flex items-center justify-between text-xs text-ink-muted">
                            <span className="text-accent font-medium">{article.category}</span>
                            <span className="tabular-nums font-medium">
                              {record.completed ? 'Completed' : `${record.percent}% read`}
                            </span>
                          </div>
                          <h3 className="font-serif text-base font-medium text-ink leading-snug">
                            {article.headline}
                          </h3>
                          <div className="h-1.5 w-full bg-paper-secondary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-accent"
                              style={{ width: `${record.percent}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {readingHistoryMagazines.length > 0 && (
                <section aria-label="Magazine reading progress">
                  <h2 className="font-display text-xl font-medium text-ink mb-4">
                    Magazines Opened
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {readingHistoryMagazines.map(({ magazine, record }) => {
                      if (!magazine) return null;
                      const pct = Math.round((record.currentPage / record.totalPages) * 100);
                      return (
                        <button
                          key={magazine.id}
                          type="button"
                          onClick={() => openMagazine(magazine, record.currentPage)}
                          className="text-left p-5 rounded-lg bg-reading border border-hairline hover:border-accent transition-colors space-y-3"
                        >
                          <div className="flex items-center justify-between text-xs text-ink-muted">
                            <span className="text-accent font-medium">
                              {magazine.publication} · {magazine.issueNumber}
                            </span>
                            <span className="tabular-nums">
                              Page {record.currentPage} of {record.totalPages}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-medium text-ink">
                            {magazine.coverHeadline}
                          </h3>
                          <div className="h-1.5 w-full bg-paper-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
