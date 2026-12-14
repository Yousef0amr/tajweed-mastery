import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Moon,
  Square,
  Sun,
  Volume2,
} from 'lucide-react';
import { BookId, BookMeta, StoryChapter } from '../types';
import MatnReciterPlayer from './MatnReciterPlayer';
import { TtsMode, playArabicAudio, stopArabicAudio } from '../utils/ttsPlayer';

interface BookReaderViewProps {
  book: BookMeta;
  chapters: StoryChapter[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  completedChapters: string[];
  onToggleComplete: (chapterId: string) => void;
  bookmarkedVerses: string[];
  onToggleBookmark: (verseKey: string) => void;
  onSwitchBook: (bookId: BookId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function BookReaderView({
  book,
  chapters,
  activeChapterId,
  onSelectChapter,
  completedChapters,
  onToggleComplete,
  bookmarkedVerses,
  onToggleBookmark,
  onSwitchBook,
  darkMode,
  onToggleDarkMode,
}: BookReaderViewProps) {
  const [fontScale, setFontScale] = useState<'normal' | 'large'>('normal');
  const [expandedVerses, setExpandedVerses] = useState<Record<number, boolean>>({});
  const [showAllNotes, setShowAllNotes] = useState<boolean>(false);
  const [memorizeMode, setMemorizeMode] = useState<boolean>(false);
  const [revealedAjuz, setRevealedAjuz] = useState<Record<number, boolean>>({});
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const [audioPlayingId, setAudioPlayingId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [reciterPauseSignal, setReciterPauseSignal] = useState<number>(0);

  useEffect(() => {
    return () => {
      stopArabicAudio();
    };
  }, []);

  const handleStopVerseAudio = () => {
    stopArabicAudio();
    setAudioLoadingId(null);
    setAudioPlayingId(null);
  };

  const handlePlaySnippet = (id: string, text: string, mode: TtsMode) => {
    if (audioPlayingId === id || audioLoadingId === id) {
      handleStopVerseAudio();
      return;
    }
    setReciterPauseSignal((n) => n + 1);
    setAudioError(null);
    setAudioLoadingId(id);
    setAudioPlayingId(null);

    void playArabicAudio({
      id,
      text,
      mode,
      onStart: () => {
        setAudioLoadingId(null);
        setAudioPlayingId(id);
      },
      onEnd: () => {
        setAudioLoadingId(null);
        setAudioPlayingId(null);
      },
      onError: (msg) => {
        setAudioLoadingId(null);
        setAudioPlayingId(null);
        setAudioError(msg);
      },
    });
  };

  const chapterIndex = Math.max(
    0,
    chapters.findIndex((c) => c.id === activeChapterId)
  );
  const chapter = chapters[chapterIndex] || chapters[0];
  const prevChapter = chapterIndex > 0 ? chapters[chapterIndex - 1] : null;
  const nextChapter = chapterIndex < chapters.length - 1 ? chapters[chapterIndex + 1] : null;
  const isCompleted = completedChapters.includes(chapter.id);
  const bookCompletedCount = chapters.filter((c) => completedChapters.includes(c.id)).length;

  const isEmerald = book.accentName === 'emerald';
  const isBrass = book.accentName === 'brass';
  const accentText = isEmerald
    ? 'text-[#0F5C4D] dark:text-[#34D399]'
    : isBrass
      ? 'text-[#9A742E] dark:text-[#E5C158]'
      : 'text-[#1D4273] dark:text-[#60A5FA]';
  const accentBg = isEmerald
    ? 'bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:text-[#08241C] dark:hover:bg-[#34D399]'
    : isBrass
      ? 'bg-[#9A742E] hover:bg-[#7D5D23] dark:bg-[#D9A74A] dark:text-[#1C1508] dark:hover:bg-[#E5C158]'
      : 'bg-[#1D4273] hover:bg-[#16335A] dark:bg-[#3B82F6] dark:text-white dark:hover:bg-[#60A5FA]';
  const accentProgress = isEmerald
    ? 'bg-[#0F5C4D] dark:bg-[#34D399]'
    : isBrass
      ? 'bg-[#9A742E] dark:bg-[#E5C158]'
      : 'bg-[#1D4273] dark:bg-[#60A5FA]';

  const handleToggleVerseNote = (verseNum: number) => {
    setExpandedVerses((prev) => ({
      ...prev,
      [verseNum]: !prev[verseNum],
    }));
  };

  const handleToggleAllNotes = () => {
    const next = !showAllNotes;
    setShowAllNotes(next);
    const updated: Record<number, boolean> = {};
    chapter.verses.forEach((v) => {
      updated[v.number] = next;
    });
    setExpandedVerses(updated);
  };

  const handleChapterChange = (id: string) => {
    handleStopVerseAudio();
    setAudioError(null);
    setExpandedVerses({});
    setShowAllNotes(false);
    setRevealedAjuz({});
    onSelectChapter(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMemorizeMode = () => {
    setMemorizeMode((prev) => !prev);
    setRevealedAjuz({});
  };

  const handleToggleRevealAjuz = (verseNum: number) => {
    setRevealedAjuz((prev) => ({
      ...prev,
      [verseNum]: !prev[verseNum],
    }));
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-8">
      {/* Workspace Utility Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4E2DC] dark:border-[#252B34]">
        <div className="space-y-1">
          <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
            {book.author} · {book.era}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-amiri text-2xl sm:text-3xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
              {book.shortTitle}
            </h1>
            <span className="text-xs text-[#78716C] dark:text-[#9CA3AF] tabular-nums">
              ({bookCompletedCount} / {chapters.length} مكتمل)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Switch between Tuhfah and Jazariyyah */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B]">
            <button
              type="button"
              onClick={() => onSwitchBook('tuhfah')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                book.id === 'tuhfah'
                  ? 'bg-white dark:bg-[#111418] text-[#0F5C4D] dark:text-[#34D399]'
                  : 'text-[#57534E] dark:text-[#A3A19C]'
              }`}
            >
              التحفة (٦١)
            </button>
            <button
              type="button"
              onClick={() => onSwitchBook('jazariyyah')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                book.id === 'jazariyyah'
                  ? 'bg-white dark:bg-[#111418] text-[#1D4273] dark:text-[#60A5FA]'
                  : 'text-[#57534E] dark:text-[#A3A19C]'
              }`}
            >
              الجزرية (١٠٩)
            </button>
            <button
              type="button"
              onClick={() => onSwitchBook('tatimmat')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                book.id === 'tatimmat'
                  ? 'bg-white dark:bg-[#111418] text-[#9A742E] dark:text-[#E5C158]'
                  : 'text-[#57534E] dark:text-[#A3A19C]'
              }`}
            >
              التتمات (٦)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFontScale((prev) => (prev === 'normal' ? 'large' : 'normal'))}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E2DC] dark:border-[#2A313C] text-[#44403C] dark:text-[#D6D3CD] hover:bg-[#F3F2EE] dark:hover:bg-[#1B212B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {fontScale === 'normal' ? 'تكبير الخط أ+' : 'حجم طبيعي أ-'}
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4E2DC] dark:border-[#2A313C] text-[#44403C] dark:text-[#D6D3CD] hover:bg-[#F3F2EE] dark:hover:bg-[#1B212B] cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Asymmetric Reading Grid (30% Chapter Rail / 70% Reading Canvas) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Chapter Sidebar Rail */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-[#A3A19C]">
              <span>مسار الحكايات</span>
              <span className="tabular-nums">
                {Math.round((bookCompletedCount / chapters.length) * 100)}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#ECEAE4] dark:bg-[#252B34] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${accentProgress}`}
                style={{ width: `${(bookCompletedCount / chapters.length) * 100}%` }}
              />
            </div>
          </div>

          <nav aria-label="فهرس حكايات الكتاب" className="rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] divide-y divide-[#ECEAE4] dark:divide-[#232933] overflow-hidden">
            {chapters.map((item) => {
              const active = item.id === chapter.id;
              const done = completedChapters.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleChapterChange(item.id)}
                  className={`w-full text-right px-4 py-3.5 flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F3F2EE] dark:bg-[#1D242E]'
                      : 'hover:bg-[#FAFAF8] dark:hover:bg-[#1A2029]'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
                      {item.order.toLocaleString('ar-EG')}. {item.verseRange}
                    </p>
                    <p
                      className={`text-sm font-semibold truncate ${
                        active
                          ? accentText
                          : 'text-[#1C1B18] dark:text-[#F1EFEA]'
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>
                  {done && (
                    <span
                      aria-label="مكتمل"
                      className={`mt-1 inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0 ${
                        isEmerald
                          ? 'bg-[#0F5C4D]/12 text-[#0F5C4D] dark:bg-[#34D399]/15 dark:text-[#34D399]'
                          : isBrass
                            ? 'bg-[#9A742E]/12 text-[#9A742E] dark:bg-[#E5C158]/15 dark:text-[#E5C158]'
                            : 'bg-[#1D4273]/12 text-[#1D4273] dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Reading Canvas */}
        <article className="lg:col-span-8 space-y-10 min-w-0">
          {/* Chapter Editorial Heading */}
          <header className="space-y-4 border-b border-[#E4E2DC] dark:border-[#252B34] pb-6">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
              {book.shortTitle} · {chapter.chapterLabel} · {chapter.verseRange} · قراءة {chapter.readTime}
            </p>
            <h2 className="font-amiri text-3xl sm:text-4xl font-bold leading-snug text-[#1C1B18] dark:text-[#F5F3EE]">
              {chapter.title}: {chapter.storyTitle}
            </h2>
            <p className="text-base leading-relaxed text-[#57534E] dark:text-[#B8B5AE]">
              {chapter.summary}
            </p>
          </header>

          {/* Reciters Audio Player for Tuhfah & Jazariyyah */}
          {book.id !== 'tatimmat' && (
            <MatnReciterPlayer
              bookId={book.id}
              chapterId={chapter.id}
              chapterTitle={chapter.title}
              accentName={book.accentName === 'emerald' ? 'emerald' : 'lapis'}
              externalPauseSignal={reciterPauseSignal}
              onStartPlayback={handleStopVerseAudio}
            />
          )}

          {audioError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-4 rounded-xl border border-[#FCA5A5] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#2A1417] px-4 py-3 text-xs text-[#991B1B] dark:text-[#FCA5A5]"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{audioError}</span>
              </div>
              <button
                type="button"
                onClick={() => setAudioError(null)}
                className="font-semibold underline underline-offset-2 shrink-0 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          )}

          {/* 1. The Story Narrative ("حكاية الباب") */}
          <section className="space-y-4">
            <h3 className={`font-amiri text-2xl font-bold ${accentText}`}>
              حكاية الباب
            </h3>
            <div
              className={`space-y-5 text-[#292524] dark:text-[#E5E2DC] max-w-prose ${
                fontScale === 'large'
                  ? 'text-lg sm:text-xl leading-[2]'
                  : 'text-base leading-[1.95]'
              }`}
            >
              {chapter.storyNarrative.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* Optional Golden Mnemonic Card */}
          {chapter.mnemonic && (
            <section className="p-6 rounded-xl border border-[#D8C9A3] dark:border-[#4A3F26] bg-[#FAF6EC] dark:bg-[#1D1A13] space-y-2">
              <p className="text-xs font-semibold text-[#9A742E] dark:text-[#E5C158]">
                المفتاح الذهبي للحفظ
              </p>
              <p className="font-amiri text-xl sm:text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE] leading-loose">
                «{chapter.mnemonic.phrase}»
              </p>
              <p className="text-sm text-[#57534E] dark:text-[#C8C5BE]">
                {chapter.mnemonic.meaning}
              </p>
            </section>
          )}

          {/* Optional Structured Rules Section (for Tatimmat & Hafs chapters) */}
          {chapter.keyRules && chapter.keyRules.length > 0 && (
            <section className="space-y-4">
              <div>
                <h3 className="font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                  الضوابط والقواعد المحرّرة
                </h3>
                <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                  خلاصة القواعد العملية المضبوطة مع إمكانية الاستماع للأمثلة القرآنية بالتشكيل
                </p>
              </div>
              <div className="rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] divide-y divide-[#ECEAE4] dark:divide-[#232933] overflow-hidden">
                {chapter.keyRules.map((item, idx) => {
                  const ruleAudioId = `rule-${chapter.id}-${idx}`;
                  return (
                    <div key={idx} className="p-5 space-y-2.5">
                      <h4 className={`font-amiri text-xl font-bold ${accentText}`}>
                        {item.title}
                      </h4>
                      <p className="text-sm leading-[1.85] text-[#44403C] dark:text-[#C8C5BE]">
                        {item.rule}
                      </p>
                      {item.example && (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dashed border-[#ECEAE4] dark:border-[#252B34]">
                          <p className="quran-text text-lg text-[#1C1B18] dark:text-[#F5F3EE]">
                            ﴿ {item.example} ﴾
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              handlePlaySnippet(ruleAudioId, item.example || '', 'quran')
                            }
                            className={`inline-flex items-center gap-1 text-xs font-medium ${accentText} hover:underline shrink-0 cursor-pointer`}
                          >
                            {audioLoadingId === ruleAudioId ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : audioPlayingId === ruleAudioId ? (
                              <Square className="w-3 h-3" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span>استمع</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. Classical Poetry Verses Folio */}
          {chapter.verses.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                  أبيات المتن وشرحها
                </h3>
                <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                  {memorizeMode
                    ? 'وضع التسميع مفعّل — اقرأ صدر البيت ثم اضغط على الشطر المخفي للتحقق من حفظك'
                    : 'اضغط على أي بيت لعرض شرحه المبسّط أو حفظه في دفترك'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleMemorizeMode}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    memorizeMode
                      ? 'bg-[#0F5C4D] text-white border-[#0F5C4D] dark:bg-[#10B981] dark:text-[#08241C] dark:border-[#10B981]'
                      : 'border-[#E4E2DC] dark:border-[#2A313C] text-[#44403C] dark:text-[#D6D3CD] hover:bg-[#F3F2EE] dark:hover:bg-[#1B212B]'
                  }`}
                >
                  {memorizeMode ? 'إنهاء وضع التسميع' : 'وضع التسميع والحفظ'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleAllNotes}
                  className="text-xs font-medium text-[#57534E] dark:text-[#A3A19C] hover:text-[#1C1B18] dark:hover:text-[#F5F3EE] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showAllNotes ? 'إخفاء كل الشروح' : 'إظهار كل الشروح'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] divide-y divide-[#ECEAE4] dark:divide-[#232933] overflow-hidden">
              {chapter.verses.map((verse) => {
                const verseKey = `${book.id}:${verse.number}`;
                const isBookmarked = bookmarkedVerses.includes(verseKey);
                const isOpen = !!expandedVerses[verse.number];
                const isAjuzHidden = memorizeMode && !revealedAjuz[verse.number];
                return (
                  <div key={verse.number} className="p-4 sm:p-5 transition-colors hover:bg-[#FAFAF8] dark:hover:bg-[#1A2029]">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <span className="mt-1.5 text-xs font-medium text-[#78716C] dark:text-[#9CA3AF] tabular-nums w-7 shrink-0 text-center">
                        {verse.number.toLocaleString('ar-EG')}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div
                          className={`grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-6 verse-hemistich text-[#1C1B18] dark:text-[#F5F3EE] ${
                            fontScale === 'large' ? 'text-2xl sm:text-[1.65rem]' : 'text-xl sm:text-[1.35rem]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleVerseNote(verse.number)}
                            className="text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] rounded"
                          >
                            {verse.sadr}
                          </button>

                          {isAjuzHidden ? (
                            <button
                              type="button"
                              onClick={() => handleToggleRevealAjuz(verse.number)}
                              className="md:text-left text-right px-3 py-0.5 rounded-lg border border-dashed border-[#C9C4B8] dark:border-[#3A4352] bg-[#F3F2EE]/80 dark:bg-[#1C222C] text-xs font-arabic-sans font-medium text-[#57534E] dark:text-[#A3A19C] hover:border-[#0F5C4D] hover:text-[#0F5C4D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
                            >
                              اضغط لإظهار عجز البيت والتحقق من حفظك
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                memorizeMode
                                  ? handleToggleRevealAjuz(verse.number)
                                  : handleToggleVerseNote(verse.number)
                              }
                              className="text-right md:text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] rounded"
                            >
                              {verse.ajuz}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            handlePlaySnippet(
                              `verse-${verseKey}`,
                              `${verse.sadr}، ${verse.ajuz}`,
                              'verse'
                            )
                          }
                          aria-label={
                            audioPlayingId === `verse-${verseKey}`
                              ? 'إيقاف قراءة البيت'
                              : 'استمع لقراءة هذا البيت'
                          }
                          title="استمع للبيت"
                          className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                            audioPlayingId === `verse-${verseKey}`
                              ? 'text-[#0F5C4D] dark:text-[#34D399] bg-[#0F5C4D]/10 dark:bg-[#34D399]/15'
                              : 'text-[#78716C] hover:text-[#0F5C4D] dark:hover:text-[#34D399]'
                          }`}
                        >
                          {audioLoadingId === `verse-${verseKey}` ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : audioPlayingId === `verse-${verseKey}` ? (
                            <Square className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(verseKey)}
                          aria-label={isBookmarked ? 'إزالة البيت من المحفوظات' : 'حفظ البيت في دفترك'}
                          className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                            isBookmarked
                              ? 'text-[#9A742E] dark:text-[#E5C158] bg-[#FAF6EC] dark:bg-[#2A2416]'
                              : 'text-[#A8A29E] hover:text-[#1C1B18] dark:hover:text-[#F5F3EE]'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleVerseNote(verse.number)}
                          aria-label={isOpen ? 'إخفاء شرح البيت' : 'عرض شرح البيت'}
                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#78716C] hover:text-[#1C1B18] dark:hover:text-[#F5F3EE] cursor-pointer"
                        >
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="mt-3 mr-10 sm:mr-11 pt-3 border-t border-dashed border-[#E4E2DC] dark:border-[#2A313C] text-sm leading-relaxed text-[#44403C] dark:text-[#C8C5BE]">
                        <span className={`font-semibold ml-1.5 ${accentText}`}>الشرح:</span>
                        {verse.note}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
          )}

          {/* 3. Quranic Examples */}
          <section className="space-y-4">
            <h3 className="font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
              شواهد وتطبيقات من القرآن الكريم
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {chapter.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-semibold ${accentText}`}>
                      {ex.ruleLabel} · {ex.surah}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        handlePlaySnippet(`ex-${chapter.id}-${idx}`, ex.ayah, 'quran')
                      }
                      className={`inline-flex items-center gap-1 text-xs font-medium ${accentText} hover:underline shrink-0 cursor-pointer`}
                    >
                      {audioLoadingId === `ex-${chapter.id}-${idx}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : audioPlayingId === `ex-${chapter.id}-${idx}` ? (
                        <Square className="w-3 h-3" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>استمع</span>
                    </button>
                  </div>
                  <p className="quran-text text-2xl text-[#1C1B18] dark:text-[#F5F3EE]">
                    ﴿ {ex.ayah} ﴾
                  </p>
                  <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#B8B5AE]">
                    <span className="font-semibold text-[#1C1B18] dark:text-[#F1EFEA]">
                      موضع الشاهد ({ex.highlight}):
                    </span>{' '}
                    {ex.explanation}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Practical Takeaways & Glossary */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#E4E2DC] dark:border-[#252B34]">
            <div className="space-y-3">
              <h3 className="font-amiri text-xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                الخلاصة العملية
              </h3>
              <dl className="space-y-3">
                {chapter.takeaways.map((t, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <dt className="text-sm font-semibold text-[#1C1B18] dark:text-[#F1EFEA]">
                      {t.title}
                    </dt>
                    <dd className="text-sm leading-relaxed text-[#57534E] dark:text-[#B8B5AE]">
                      {t.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="space-y-3">
              <h3 className="font-amiri text-xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                مفاتيح الألفاظ في المتن
              </h3>
              <dl className="space-y-3">
                {chapter.glossary.map((g, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <dt className={`font-amiri text-lg font-bold ${accentText}`}>{g.term}</dt>
                    <dd className="text-sm leading-relaxed text-[#57534E] dark:text-[#B8B5AE]">
                      {g.meaning}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Completion & Next/Previous Chapter Controls */}
          <footer className="pt-6 border-t border-[#E4E2DC] dark:border-[#252B34] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onToggleComplete(chapter.id)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                isCompleted
                  ? 'border border-[#0F5C4D] text-[#0F5C4D] dark:border-[#34D399] dark:text-[#34D399] bg-[#0F5C4D]/5'
                  : `text-white ${accentBg}`
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{isCompleted ? 'أتممت هذه الحكاية' : 'علّم الحكاية كمكتملة'}</span>
            </button>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              {prevChapter && (
                <button
                  type="button"
                  onClick={() => handleChapterChange(prevChapter.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#44403C] dark:text-[#D6D3CD] border border-[#E4E2DC] dark:border-[#2A313C] hover:bg-[#F3F2EE] dark:hover:bg-[#1B212B] rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>السابقة</span>
                </button>
              )}

              {nextChapter && (
                <button
                  type="button"
                  onClick={() => handleChapterChange(nextChapter.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1C1B18] dark:text-[#F5F3EE] border border-[#1C1B18]/20 dark:border-[#3B4454] hover:bg-[#F3F2EE] dark:hover:bg-[#1B212B] rounded-lg transition-colors cursor-pointer"
                >
                  <span>الحكاية التالية</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}
