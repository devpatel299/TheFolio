import React, { useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { EditorialProvider, useEditorial } from './context/EditorialContext';
import { AppShell } from './components/navigation/AppShell';
import { HomePage } from './pages/Home/HomePage';
import { DiscoverPage } from './pages/Discover/DiscoverPage';
import { MagazinesPage } from './pages/Magazines/MagazinesPage';
import { BookmarksPage } from './pages/Bookmarks/BookmarksPage';
import { ProfilePage } from './pages/Profile/ProfilePage';
import { ArticleReaderModal } from './pages/Article/ArticleReaderModal';
import { MagazineReaderModal } from './pages/MagazineReader/MagazineReaderModal';
import { SearchOverlay } from './components/shared/SearchOverlay';

const FolioViewport: React.FC = () => {
  const { activeTab, selectedCategory, activeArticle, activeMagazine, isSearchOpen } = useEditorial();
  const hasOverlayOpen = Boolean(activeArticle || activeMagazine || isSearchOpen);

  // Reset scroll to top whenever the user switches primary sections
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [activeTab]);

  // Also return to the top of the feed when picking a new Home category
  useEffect(() => {
    if (activeTab === 'home') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [selectedCategory, activeTab]);

  // Lock background page scroll strictly while a full-screen reader or search modal is open
  useEffect(() => {
    if (!hasOverlayOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [hasOverlayOpen]);

  return (
    <>
      <AppShell>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            {activeTab === 'home' && <HomePage />}
            {activeTab === 'discover' && <DiscoverPage />}
            {activeTab === 'magazines' && <MagazinesPage />}
            {activeTab === 'bookmarks' && <BookmarksPage />}
            {activeTab === 'profile' && <ProfilePage />}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      <AnimatePresence>
        {activeArticle && (
          <ArticleReaderModal key={activeArticle.id} article={activeArticle} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeMagazine && (
          <MagazineReaderModal
            key={activeMagazine.magazine.id}
            magazine={activeMagazine.magazine}
            initialPage={activeMagazine.initialPage}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{isSearchOpen && <SearchOverlay key="search-overlay" />}</AnimatePresence>
    </>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <EditorialProvider>
        <FolioViewport />
      </EditorialProvider>
    </MotionConfig>
  );
}
