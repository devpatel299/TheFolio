import React from 'react';
import {
  Bookmark,
  BookOpen,
  Compass,
  Moon,
  Newspaper,
  Search,
  Sun,
  User,
} from 'lucide-react';
import { useEditorial } from '../../context/EditorialContext';
import type { NavTab } from '../../types/editorial';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Newspaper },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'magazines', label: 'Magazines', icon: BookOpen },
  { id: 'bookmarks', label: 'Library', icon: Bookmark },
  { id: 'profile', label: 'Profile', icon: User },
];

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    openSearch,
    appTheme,
    toggleAppTheme,
    bookmarks,
    providerLabel,
    toastMessage,
  } = useEditorial();

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-paper text-ink paper-grain flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Sidebar (dedicated desktop editorial rail) */}
      <aside
        aria-label="Primary desktop navigation"
        className="hidden lg:flex lg:flex-col lg:w-[232px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto editorial-scroll border-r border-hairline bg-paper px-5 py-7 justify-between"
      >
        <div>
          {/* Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-left group focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
            aria-label="The Folio Home"
          >
            <span className="block font-display text-[1.95rem] leading-none tracking-[-0.03em] font-semibold text-ink">
              The Folio
            </span>
          </button>
          <p className="mt-2 text-[11px] text-ink-muted tracking-[0.06em] uppercase">
            Sunday · Dec 6, 2026
          </p>

          {/* Search trigger */}
          <button
            type="button"
            onClick={() => openSearch()}
            className="mt-6 w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-paper-secondary/80 hover:bg-paper-secondary border border-hairline text-sm text-ink-muted hover:text-ink transition-colors"
            aria-label="Search stories and magazines"
          >
            <span className="flex items-center gap-2.5">
              <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Search edition</span>
            </span>
            <kbd className="text-[11px] font-sans text-ink-muted/80 px-1.5 py-0.5 border border-hairline rounded">
              /
            </kbd>
          </button>

          {/* Main nav links */}
          <nav className="mt-7 space-y-1" aria-label="Main sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-ink text-paper font-medium'
                      : 'text-ink-muted hover:text-ink hover:bg-paper-secondary/60'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'bookmarks' && bookmarks.length > 0 && (
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? 'text-paper/80' : 'text-ink-muted'
                      }`}
                    >
                      {bookmarks.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom sidebar utility: Theme toggle + Edition disclosure */}
        <div className="pt-5 border-t border-hairline space-y-3">
          <button
            type="button"
            onClick={toggleAppTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-ink-muted hover:text-ink hover:bg-paper-secondary/60 transition-colors"
            aria-label={appTheme === 'beige' ? 'Switch to Dark Ink theme' : 'Switch to Warm Paper theme'}
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              {appTheme === 'beige' ? (
                <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{appTheme === 'beige' ? 'Dark Ink Mode' : 'Warm Paper Mode'}</span>
            </span>
          </button>
          <p className="px-3 text-[11px] leading-relaxed text-ink-muted">
            {providerLabel} · Demonstration journalism & interactive magazine archive.
          </p>
        </div>
      </aside>

      {/* Mobile Compact Top App Bar (52px height — respects 15% aggregate sticky cap) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-paper/95 backdrop-blur-sm border-b border-hairline flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="font-display text-[1.45rem] leading-none font-semibold tracking-[-0.025em] text-ink whitespace-nowrap shrink-0"
          aria-label="The Folio Home"
        >
          The Folio
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => openSearch()}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-ink hover:bg-paper-secondary/80 transition-colors"
            aria-label="Search stories and magazines"
          >
            <Search className="w-[19px] h-[19px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={toggleAppTheme}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-ink hover:bg-paper-secondary/80 transition-colors"
            aria-label={appTheme === 'beige' ? 'Switch to Dark Ink theme' : 'Switch to Warm Paper theme'}
          >
            {appTheme === 'beige' ? (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Central Content Area */}
      <main className="flex-1 min-w-0 pb-[72px] lg:pb-12">{children}</main>

      {/* Mobile Persistent Bottom Navigation (Material You inspired — 58px height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-paper/95 backdrop-blur-sm border-t border-hairline pb-safe"
      >
        <div className="grid grid-cols-5 h-[58px] max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] active:scale-95 transition-transform"
              >
                <span
                  className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors ${
                    isActive
                      ? 'bg-ink text-paper'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span
                  className={`text-[10px] leading-none tracking-[0.01em] whitespace-nowrap ${
                    isActive ? 'text-ink font-semibold' : 'text-ink-muted font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[76px] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-ink text-paper text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
