import React, { useMemo, useState } from 'react';
import { BookOpen, Moon, RotateCcw, Sun } from 'lucide-react';
import { useEditorial } from '../../context/EditorialContext';
import { computeReadingStats } from '../../utils/editorialLogic';

export const ProfilePage: React.FC = () => {
  const {
    articles,
    articleProgress,
    magazineProgress,
    bookmarks,
    appTheme,
    setAppTheme,
    readerSettings,
    updateReaderSettings,
    clearHistory,
    providerLabel,
  } = useEditorial();

  const [confirmClear, setConfirmClear] = useState(false);

  const stats = useMemo(
    () => computeReadingStats(articleProgress, articles),
    [articleProgress, articles]
  );

  const magazinesOpened = Object.keys(magazineProgress).length;

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 lg:pt-8 space-y-10 pb-10">
      <header className="pb-5 border-b border-hairline">
        <p className="text-xs uppercase tracking-[0.09em] text-accent font-medium">
          Reader Preferences & Colophon
        </p>
        <h1 className="mt-1 font-display text-[2.1rem] sm:text-[2.75rem] leading-[1.04] font-medium text-ink">
          Profile & Edition Settings
        </h1>
      </header>

      {/* Reading Ledger Metrics */}
      <section aria-label="Reading summary" className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-reading border border-hairline">
          <div className="font-display text-3xl text-ink tabular-nums">{stats.completedCount}</div>
          <div className="text-xs text-ink-muted mt-1">Stories Finished</div>
        </div>
        <div className="p-4 rounded-lg bg-reading border border-hairline">
          <div className="font-display text-3xl text-ink tabular-nums">{magazinesOpened}</div>
          <div className="text-xs text-ink-muted mt-1">Magazines Explored</div>
        </div>
        <div className="p-4 rounded-lg bg-reading border border-hairline">
          <div className="font-display text-3xl text-ink tabular-nums">{bookmarks.length}</div>
          <div className="text-xs text-ink-muted mt-1">Library Items</div>
        </div>
        <div className="p-4 rounded-lg bg-reading border border-hairline">
          <div className="font-display text-3xl text-ink tabular-nums">
            {stats.estimatedMinutesRead}m
          </div>
          <div className="text-xs text-ink-muted mt-1">Reading Time</div>
        </div>
      </section>

      {/* Application Visual Theme */}
      <section aria-label="Application appearance" className="space-y-4 pb-8 border-b border-hairline">
        <div>
          <h2 className="font-display text-2xl font-medium text-ink">Edition Appearance</h2>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Warm paper beige and deep ink is the default brand palette; Dark Ink preserves editorial contrast for evening sessions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setAppTheme('beige')}
            aria-pressed={appTheme === 'beige'}
            className={`p-5 rounded-lg border text-left transition-all flex items-start justify-between gap-4 ${
              appTheme === 'beige'
                ? 'border-accent ring-2 ring-accent/40 bg-[#EDE5D5] text-[#171613]'
                : 'border-hairline bg-reading hover:border-accent/60'
            }`}
          >
            <div>
              <div className="text-sm font-semibold">Warm Paper Editorial (Default)</div>
              <p className="text-xs opacity-75 mt-1">
                Paper beige (#EDE5D5), soft ivory reading surfaces, deep ink black typography.
              </p>
            </div>
            <Sun className="w-5 h-5 shrink-0 text-[#947653]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setAppTheme('dark')}
            aria-pressed={appTheme === 'dark'}
            className={`p-5 rounded-lg border text-left transition-all flex items-start justify-between gap-4 ${
              appTheme === 'dark'
                ? 'border-accent ring-2 ring-accent/40 bg-[#141311] text-[#EFECE6]'
                : 'border-hairline bg-reading hover:border-accent/60'
            }`}
          >
            <div>
              <div className="text-sm font-semibold">Dark Ink Editorial</div>
              <p className="text-xs opacity-75 mt-1">
                Charcoal ink canvas with warm alabaster prose for low-light reading comfort.
              </p>
            </div>
            <Moon className="w-5 h-5 shrink-0 text-[#B8966E]" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Default Reader Typography Settings */}
      <section aria-label="Default reader preferences" className="space-y-5 pb-8 border-b border-hairline">
        <div>
          <h2 className="font-display text-2xl font-medium text-ink">Default Reader Comfort</h2>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Saved locally across sessions and applied whenever you open an article.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-lg bg-reading border border-hairline space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                Body Type Size
              </span>
              <span className="text-xs font-medium tabular-nums">{readerSettings.fontSize}px</span>
            </div>
            <input
              type="range"
              min={15}
              max={24}
              value={readerSettings.fontSize}
              onChange={(e) => updateReaderSettings({ fontSize: Number(e.target.value) })}
              aria-label="Default article font size"
              className="w-full accent-[#947653]"
            />

            <div className="pt-2">
              <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted mb-2">
                Body Typeface
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateReaderSettings({ fontFamily: 'serif' })}
                  className={`py-2 rounded-lg border text-xs font-serif ${
                    readerSettings.fontFamily === 'serif'
                      ? 'bg-ink text-paper border-transparent'
                      : 'border-hairline text-ink hover:bg-paper-secondary'
                  }`}
                >
                  Newsreader Serif
                </button>
                <button
                  type="button"
                  onClick={() => updateReaderSettings({ fontFamily: 'sans' })}
                  className={`py-2 rounded-lg border text-xs font-sans ${
                    readerSettings.fontFamily === 'sans'
                      ? 'bg-ink text-paper border-transparent'
                      : 'border-hairline text-ink hover:bg-paper-secondary'
                  }`}
                >
                  Inter Sans
                </button>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-reading border border-hairline space-y-4">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted mb-2">
                Default Article Reading Mode
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateReaderSettings({ defaultReadingMode: 'scroll' })}
                  className={`py-2 rounded-lg border text-xs ${
                    readerSettings.defaultReadingMode === 'scroll'
                      ? 'bg-ink text-paper border-transparent'
                      : 'border-hairline text-ink hover:bg-paper-secondary'
                  }`}
                >
                  Continuous Scroll
                </button>
                <button
                  type="button"
                  onClick={() => updateReaderSettings({ defaultReadingMode: 'book' })}
                  className={`py-2 rounded-lg border text-xs ${
                    readerSettings.defaultReadingMode === 'book'
                      ? 'bg-ink text-paper border-transparent'
                      : 'border-hairline text-ink hover:bg-paper-secondary'
                  }`}
                >
                  Book Page-Turn
                </button>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted mb-2">
                Article Paper Surface
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'paper', label: 'Warm Paper' },
                    { id: 'ivory', label: 'Soft Ivory' },
                    { id: 'night', label: 'Night Ink' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateReaderSettings({ readerTheme: item.id })}
                    className={`py-2 rounded-lg border text-xs ${
                      readerSettings.readerTheme === item.id
                        ? 'bg-ink text-paper border-transparent'
                        : 'border-hairline text-ink hover:bg-paper-secondary'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Data, Edition Transparency & Typography Colophon */}
      <section aria-label="Publication colophon and storage" className="space-y-5">
        <div className="p-5 rounded-lg bg-reading border border-hairline space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Colophon & Content Architecture</span>
          </div>
          <p className="text-sm leading-relaxed text-ink-muted">
            <strong className="text-ink font-medium">Typography:</strong> Display headlines and magazine mastheads are set in{' '}
            <span className="font-display text-ink">Bodoni Moda</span> (a licensed high-contrast Didone editorial serif selected as the open typographic counterpart to Bevas), paired with{' '}
            <span className="font-serif text-ink">Newsreader</span> for long-form prose and Inter for navigation controls.
          </p>
          <p className="text-sm leading-relaxed text-ink-muted">
            <strong className="text-ink font-medium">Active Data Provider:</strong> {providerLabel}. Articles and magazines shown in this environment are clearly labeled illustrative sample features while the news data service remains ready to connect to a server-side news API proxy.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-lg border border-hairline">
          <div>
            <h3 className="text-sm font-semibold text-ink">Local Reading Progress</h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Stored privately in your browser. Bookmarks and collections remain untouched when clearing progress.
            </p>
          </div>
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-4 py-2.5 rounded-lg border border-hairline text-xs font-medium text-ink hover:bg-paper-secondary flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Reading History</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearHistory();
                  setConfirmClear(false);
                }}
                className="px-3.5 py-2 rounded-lg bg-red-700 text-white text-xs font-medium whitespace-nowrap"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3.5 py-2 rounded-lg border border-hairline text-xs text-ink whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
