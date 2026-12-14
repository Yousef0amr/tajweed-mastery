/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import BookReaderView from './components/BookReaderView';
import TajweedLabView from './components/TajweedLabView';
import QuizView from './components/QuizView';
import MatnIndexView from './components/MatnIndexView';
import { TUHFAH_CHAPTERS, TUHFAH_META } from './data/tuhfahData';
import { JAZARIYYAH_CHAPTERS, JAZARIYYAH_META } from './data/jazariyyahData';
import { TATIMMAT_CHAPTERS, TATIMMAT_META } from './data/tatimmatData';
import { ActiveSection, BookId } from './types';

const STORAGE_COMPLETED = 'hikayat_tajweed_completed_v1';
const STORAGE_BOOKMARKS = 'hikayat_tajweed_bookmarks_v1';
const STORAGE_THEME = 'hikayat_tajweed_theme_v1';

function readStoredArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('home');
  const [tuhfahChapterId, setTuhfahChapterId] = useState<string>(TUHFAH_CHAPTERS[0].id);
  const [jazariyyahChapterId, setJazariyyahChapterId] = useState<string>(JAZARIYYAH_CHAPTERS[0].id);
  const [tatimmatChapterId, setTatimmatChapterId] = useState<string>(TATIMMAT_CHAPTERS[0].id);
  const [completedChapters, setCompletedChapters] = useState<string[]>(() =>
    readStoredArray(STORAGE_COMPLETED)
  );
  const [bookmarkedVerses, setBookmarkedVerses] = useState<string[]>(() =>
    readStoredArray(STORAGE_BOOKMARKS)
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_THEME) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(STORAGE_THEME, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_COMPLETED, JSON.stringify(completedChapters));
    } catch {
      // ignore storage errors
    }
  }, [completedChapters]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(bookmarkedVerses));
    } catch {
      // ignore storage errors
    }
  }, [bookmarkedVerses]);

  const handleNavigate = (section: ActiveSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBook = (bookId: BookId, chapterId?: string) => {
    if (bookId === 'tuhfah') {
      if (chapterId) setTuhfahChapterId(chapterId);
      setActiveSection('tuhfah');
    } else if (bookId === 'jazariyyah') {
      if (chapterId) setJazariyyahChapterId(chapterId);
      setActiveSection('jazariyyah');
    } else {
      if (chapterId) setTatimmatChapterId(chapterId);
      setActiveSection('tatimmat');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleComplete = (chapterId: string) => {
    setCompletedChapters((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const handleToggleBookmark = (verseKey: string) => {
    setBookmarkedVerses((prev) =>
      prev.includes(verseKey)
        ? prev.filter((k) => k !== verseKey)
        : [...prev, verseKey]
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1C1B18] dark:bg-[#111418] dark:text-[#F1EFEA] transition-colors">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        completedCount={completedChapters.length}
      />

      <main className="flex-1">
        {activeSection === 'home' && (
          <HomeView
            onOpenBook={handleOpenBook}
            onNavigate={handleNavigate}
            completedChapters={completedChapters}
            bookmarkedCount={bookmarkedVerses.length}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          />
        )}

        {activeSection === 'tuhfah' && (
          <BookReaderView
            book={TUHFAH_META}
            chapters={TUHFAH_CHAPTERS}
            activeChapterId={tuhfahChapterId}
            onSelectChapter={setTuhfahChapterId}
            completedChapters={completedChapters}
            onToggleComplete={handleToggleComplete}
            bookmarkedVerses={bookmarkedVerses}
            onToggleBookmark={handleToggleBookmark}
            onSwitchBook={(bookId) => handleOpenBook(bookId)}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          />
        )}

        {activeSection === 'jazariyyah' && (
          <BookReaderView
            book={JAZARIYYAH_META}
            chapters={JAZARIYYAH_CHAPTERS}
            activeChapterId={jazariyyahChapterId}
            onSelectChapter={setJazariyyahChapterId}
            completedChapters={completedChapters}
            onToggleComplete={handleToggleComplete}
            bookmarkedVerses={bookmarkedVerses}
            onToggleBookmark={handleToggleBookmark}
            onSwitchBook={(bookId) => handleOpenBook(bookId)}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          />
        )}

        {activeSection === 'tatimmat' && (
          <BookReaderView
            book={TATIMMAT_META}
            chapters={TATIMMAT_CHAPTERS}
            activeChapterId={tatimmatChapterId}
            onSelectChapter={setTatimmatChapterId}
            completedChapters={completedChapters}
            onToggleComplete={handleToggleComplete}
            bookmarkedVerses={bookmarkedVerses}
            onToggleBookmark={handleToggleBookmark}
            onSwitchBook={(bookId) => handleOpenBook(bookId)}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          />
        )}

        {activeSection === 'lab' && <TajweedLabView />}

        {activeSection === 'quiz' && <QuizView />}

        {activeSection === 'index' && (
          <MatnIndexView
            onOpenBook={handleOpenBook}
            bookmarkedVerses={bookmarkedVerses}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
      </main>

      <footer className="border-t border-[#E4E2DC] dark:border-[#252B34] bg-[#F3F2EE]/50 dark:bg-[#14181F]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78716C] dark:text-[#9CA3AF]">
          <p className="font-amiri text-base text-[#1C1B18] dark:text-[#E5E2DC]">
            حكايات التحفة والجزرية — مجلس تعليمي لتيسير متون التجويد
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleOpenBook('tuhfah')}
              className="hover:text-[#1C1B18] dark:hover:text-[#F5F3EE] cursor-pointer"
            >
              تحفة الأطفال
            </button>
            <button
              type="button"
              onClick={() => handleOpenBook('jazariyyah')}
              className="hover:text-[#1C1B18] dark:hover:text-[#F5F3EE] cursor-pointer"
            >
              المقدمة الجزرية
            </button>
            <button
              type="button"
              onClick={() => handleOpenBook('tatimmat')}
              className="hover:text-[#1C1B18] dark:hover:text-[#F5F3EE] cursor-pointer"
            >
              تتمات التجويد
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('lab')}
              className="hover:text-[#1C1B18] dark:hover:text-[#F5F3EE] cursor-pointer"
            >
              مختبر التجويد
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('quiz')}
              className="hover:text-[#1C1B18] dark:hover:text-[#F5F3EE] cursor-pointer"
            >
              الاختبارات
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
