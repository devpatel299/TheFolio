import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateReadingPercent,
  computeReadingStats,
  getNextMagazinePage,
  getPrevMagazinePage,
  getSpreadPages,
  paginateArticleBlocks,
  searchEditorialCatalog,
  shouldCompletePageTurn,
  toggleBookmarkEntry,
} from './editorialLogic';
import { SAMPLE_ARTICLES } from '../data/articles';
import { SAMPLE_MAGAZINES } from '../data/magazines';

test('calculateReadingPercent clamps smoothly between 0 and 100', () => {
  assert.equal(calculateReadingPercent(0, 2000, 800), 0);
  assert.equal(calculateReadingPercent(600, 2000, 800), 50);
  assert.equal(calculateReadingPercent(1200, 2000, 800), 100);
  assert.equal(calculateReadingPercent(1600, 2000, 800), 100);
  assert.equal(calculateReadingPercent(0, 500, 800), 100);
});

test('shouldCompletePageTurn honors drag distance threshold and flick velocity', () => {
  // Dragging past 32% threshold completes turn even with zero velocity
  assert.equal(shouldCompletePageTurn(0.4, 0, 'next'), true);
  assert.equal(shouldCompletePageTurn(0.2, 0, 'next'), false);
  // Fast leftward flick completes next turn even at 12% distance
  assert.equal(shouldCompletePageTurn(0.12, -0.6, 'next'), true);
  // Fast rightward flick cancels next turn
  assert.equal(shouldCompletePageTurn(0.5, 0.7, 'next'), false);
  // Fast rightward flick completes prev turn
  assert.equal(shouldCompletePageTurn(0.15, 0.55, 'prev'), true);
});

test('getSpreadPages and navigation step cleanly across cover and double-page spreads', () => {
  assert.deepEqual(getSpreadPages(1, 12, true), [1]);
  assert.deepEqual(getSpreadPages(2, 12, true), [2, 3]);
  assert.deepEqual(getSpreadPages(3, 12, true), [2, 3]);
  assert.deepEqual(getSpreadPages(12, 12, true), [12]);
  assert.deepEqual(getSpreadPages(5, 12, false), [5]);

  assert.equal(getNextMagazinePage(1, 12, true), 2);
  assert.equal(getNextMagazinePage(2, 12, true), 4);
  assert.equal(getPrevMagazinePage(4, 12, true), 2);
  assert.equal(getPrevMagazinePage(2, 12, true), 1);
  assert.equal(getNextMagazinePage(1, 12, false), 2);
  assert.equal(getPrevMagazinePage(2, 12, false), 1);
});

test('paginateArticleBlocks splits content cleanly into book chapters', () => {
  const blocks = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  const pages = paginateArticleBlocks(blocks, 3);
  assert.equal(pages.length, 3);
  assert.deepEqual(pages[0], ['a', 'b', 'c']);
  assert.deepEqual(pages[2], ['g']);
});

test('searchEditorialCatalog filters across query, category, and content type', () => {
  const archResults = searchEditorialCatalog(SAMPLE_ARTICLES, SAMPLE_MAGAZINES, {
    query: 'limestone',
    type: 'all',
    category: 'All',
    dateRange: 'any',
  });
  assert.ok(archResults.articles.length >= 1);
  assert.ok(archResults.magazines.some((m) => m.id === 'monograph-issue-14'));

  const magOnly = searchEditorialCatalog(SAMPLE_ARTICLES, SAMPLE_MAGAZINES, {
    query: 'monograph',
    type: 'magazine',
    category: 'All',
    dateRange: 'any',
  });
  assert.equal(magOnly.articles.length, 0);
  assert.equal(magOnly.magazines.length, 1);

  const scienceOnly = searchEditorialCatalog(SAMPLE_ARTICLES, SAMPLE_MAGAZINES, {
    query: '',
    type: 'article',
    category: 'Science',
    dateRange: 'any',
  });
  assert.ok(scienceOnly.articles.length >= 2);
});

test('toggleBookmarkEntry adds, distinguishes magazine pages, and removes cleanly', () => {
  let list = toggleBookmarkEntry([], {
    type: 'article',
    targetId: 'quiet-monuments-civic-stone',
    collectionIds: ['favorites'],
  });
  assert.equal(list.length, 1);

  // Saving specific magazine page alongside article
  list = toggleBookmarkEntry(list, {
    type: 'magazine-page',
    targetId: 'monograph-issue-14',
    pageNumber: 6,
    pageTitle: 'Why Stone Outlives the Glass Curtain Wall',
    collectionIds: ['research'],
  });
  assert.equal(list.length, 2);

  // Toggling same article removes it
  list = toggleBookmarkEntry(list, {
    type: 'article',
    targetId: 'quiet-monuments-civic-stone',
    collectionIds: ['favorites'],
  });
  assert.equal(list.length, 1);
  assert.equal(list[0].pageNumber, 6);
});

test('computeReadingStats aggregates completed and in-progress stories accurately', () => {
  const stats = computeReadingStats(
    {
      'quiet-monuments-civic-stone': {
        articleId: 'quiet-monuments-civic-stone',
        percent: 100,
        scrollPosition: 2400,
        lastReadAt: '2026-12-06T08:00:00Z',
        completed: true,
      },
      'deep-drift-ocean-observatory': {
        articleId: 'deep-drift-ocean-observatory',
        percent: 50,
        scrollPosition: 1000,
        lastReadAt: '2026-12-06T09:00:00Z',
        completed: false,
      },
    },
    SAMPLE_ARTICLES
  );
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.inProgressCount, 1);
  assert.equal(stats.estimatedMinutesRead, 13);
});
