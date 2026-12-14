import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Loader2, Search, Square, Volume2 } from 'lucide-react';
import { TUHFAH_CHAPTERS } from '../data/tuhfahData';
import { JAZARIYYAH_CHAPTERS } from '../data/jazariyyahData';
import { TATIMMAT_CHAPTERS } from '../data/tatimmatData';
import { BookId } from '../types';
import { playArabicAudio, stopArabicAudio } from '../utils/ttsPlayer';

interface MatnIndexViewProps {
  onOpenBook: (bookId: BookId, chapterId: string) => void;
  bookmarkedVerses: string[];
  onToggleBookmark: (verseKey: string) => void;
}

type IndexTab = 'chapters' | 'verses' | 'bookmarks';

function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}

export default function MatnIndexView({
  onOpenBook,
  bookmarkedVerses,
  onToggleBookmark,
}: MatnIndexViewProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<IndexTab>('chapters');
  const [bookFilter, setBookFilter] = useState<'all' | BookId>('all');
  const [audioLoadingKey, setAudioLoadingKey] = useState<string | null>(null);
  const [audioPlayingKey, setAudioPlayingKey] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopArabicAudio();
    };
  }, []);

  const handlePlayVerse = (key: string, sadr: string, ajuz: string) => {
    if (audioPlayingKey === key || audioLoadingKey === key) {
      stopArabicAudio();
      setAudioLoadingKey(null);
      setAudioPlayingKey(null);
      return;
    }
    setAudioLoadingKey(key);
    setAudioPlayingKey(null);
    void playArabicAudio({
      id: `idx-${key}`,
      text: `${sadr}، ${ajuz}`,
      mode: 'verse',
      onStart: () => {
        setAudioLoadingKey(null);
        setAudioPlayingKey(key);
      },
      onEnd: () => {
        setAudioLoadingKey(null);
        setAudioPlayingKey(null);
      },
      onError: () => {
        setAudioLoadingKey(null);
        setAudioPlayingKey(null);
      },
    });
  };

  const allChapters = useMemo(
    () => [...TUHFAH_CHAPTERS, ...JAZARIYYAH_CHAPTERS, ...TATIMMAT_CHAPTERS],
    []
  );

  const allVerses = useMemo(
    () =>
      allChapters.flatMap((chapter) =>
        chapter.verses.map((v) => ({
          ...v,
          bookId: chapter.bookId,
          chapterId: chapter.id,
          chapterTitle: chapter.title,
          key: `${chapter.bookId}:${v.number}`,
        }))
      ),
    [allChapters]
  );

  const normalizedQuery = normalizeArabic(query);

  const filteredChapters = allChapters.filter((ch) => {
    if (bookFilter !== 'all' && ch.bookId !== bookFilter) return false;
    if (!normalizedQuery) return true;
    return (
      normalizeArabic(ch.title).includes(normalizedQuery) ||
      normalizeArabic(ch.storyTitle).includes(normalizedQuery) ||
      normalizeArabic(ch.summary).includes(normalizedQuery)
    );
  });

  const filteredVerses = allVerses.filter((v) => {
    if (bookFilter !== 'all' && v.bookId !== bookFilter) return false;
    if (activeTab === 'bookmarks' && !bookmarkedVerses.includes(v.key)) return false;
    if (!normalizedQuery) return true;
    return (
      normalizeArabic(v.sadr).includes(normalizedQuery) ||
      normalizeArabic(v.ajuz).includes(normalizedQuery) ||
      normalizeArabic(v.note).includes(normalizedQuery) ||
      normalizeArabic(v.chapterTitle).includes(normalizedQuery)
    );
  });

  return (
    <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8 py-10 pb-20 space-y-8">
      <div className="space-y-2 border-b border-[#E4E2DC] dark:border-[#252B34] pb-6">
        <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
          الفهرس والبحث الشامل · التحفة والجزرية
        </p>
        <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
          فهرس المتون والأبيات المحفوظة
        </h1>
        <p className="text-sm text-[#57534E] dark:text-[#A3A19C]">
          ابحث في أي باب أو بيت شعري (حتى بدون تشكيل)، أو راجع الأبيات التي حفظتها في دفترك الشخصي.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#78716C] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث مثلًا: الإقلاب، القلقلة، مخارج، المد اللازم..."
            className="w-full pr-10 pl-4 py-2.5 text-sm rounded-lg border border-[#E4E2DC] dark:border-[#2A313C] bg-white dark:bg-[#161B22] text-[#1C1B18] dark:text-[#F1EFEA] placeholder:text-[#A8A29E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B]">
            {[
              { id: 'chapters' as IndexTab, label: `الأبواب (${allChapters.length.toLocaleString('ar-EG')})` },
              { id: 'verses' as IndexTab, label: `كل الأبيات (${allVerses.length.toLocaleString('ar-EG')})` },
              { id: 'bookmarks' as IndexTab, label: `المحفوظة (${bookmarkedVerses.length.toLocaleString('ar-EG')})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#111418] text-[#1C1B18] dark:text-[#F5F3EE]'
                    : 'text-[#57534E] dark:text-[#A3A19C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B]">
            {[
              { id: 'all' as const, label: 'الكل' },
              { id: 'tuhfah' as const, label: 'التحفة' },
              { id: 'jazariyyah' as const, label: 'الجزرية' },
              { id: 'tatimmat' as const, label: 'التتمات' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBookFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  bookFilter === f.id
                    ? 'bg-white dark:bg-[#111418] text-[#0F5C4D] dark:text-[#34D399]'
                    : 'text-[#57534E] dark:text-[#A3A19C]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results View */}
      {activeTab === 'chapters' ? (
        filteredChapters.length === 0 ? (
          <div className="p-10 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] text-center text-sm text-[#78716C] dark:text-[#9CA3AF]">
            لا توجد أبواب تطابق عبارة البحث «{query}». جرّب البحث في تبويب «كل الأبيات».
          </div>
        ) : (
          <div className="divide-y divide-[#E4E2DC] dark:divide-[#252B34] border-y border-[#E4E2DC] dark:border-[#252B34]">
            {filteredChapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onOpenBook(ch.bookId, ch.id)}
                className="w-full text-right py-4 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F3F2EE]/70 dark:hover:bg-[#181D24] transition-colors cursor-pointer group"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                    {ch.bookId === 'tuhfah'
                      ? 'تحفة الأطفال'
                      : ch.bookId === 'jazariyyah'
                        ? 'المقدمة الجزرية'
                        : 'تتمات التجويد وحفص'}{' '}
                    · {ch.chapterLabel} · {ch.verseRange}
                  </p>
                  <h2 className="font-amiri text-xl font-bold text-[#1C1B18] dark:text-[#F5F3EE] group-hover:text-[#0F5C4D] dark:group-hover:text-[#34D399] transition-colors">
                    {ch.title} — {ch.storyTitle}
                  </h2>
                  <p className="text-xs text-[#57534E] dark:text-[#A3A19C] max-w-2xl">
                    {ch.summary}
                  </p>
                </div>
                <ArrowLeft className="w-4 h-4 text-[#78716C] shrink-0 transition-transform group-hover:-translate-x-1" />
              </button>
            ))}
          </div>
        )
      ) : filteredVerses.length === 0 ? (
        <div className="p-10 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] text-center text-sm text-[#78716C] dark:text-[#9CA3AF]">
          {activeTab === 'bookmarks' && !query
            ? 'لم تحفظ أي أبيات في دفترك بعد. اضغط على أيقونة الحفظ بجانب أي بيت أثناء قراءة التحفة أو الجزرية ليظهر هنا.'
            : `لا توجد أبيات مطابقة لعبارة «${query}».`}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] divide-y divide-[#ECEAE4] dark:divide-[#232933]">
          {filteredVerses.map((v) => {
            const isBookmarked = bookmarkedVerses.includes(v.key);
            return (
              <div key={v.key} className="p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#9CA3AF]">
                  <span>
                    {v.bookId === 'tuhfah'
                      ? 'تحفة الأطفال'
                      : v.bookId === 'jazariyyah'
                        ? 'المقدمة الجزرية'
                        : 'تتمات التجويد وحفص'}{' '}
                    · {v.chapterTitle} · البيت {v.number.toLocaleString('ar-EG')}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handlePlayVerse(v.key, v.sadr, v.ajuz)}
                      className="inline-flex items-center gap-1 text-[#0F5C4D] dark:text-[#34D399] hover:underline cursor-pointer"
                    >
                      {audioLoadingKey === v.key ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : audioPlayingKey === v.key ? (
                        <Square className="w-3 h-3" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>{audioPlayingKey === v.key ? 'إيقاف' : 'استمع'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenBook(v.bookId, v.chapterId)}
                      className="text-[#0F5C4D] dark:text-[#34D399] hover:underline cursor-pointer"
                    >
                      افتح الحكاية
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(v.key)}
                      aria-label={isBookmarked ? 'إزالة الحفظ' : 'حفظ البيت'}
                      className={`inline-flex items-center gap-1 cursor-pointer ${
                        isBookmarked
                          ? 'text-[#9A742E] dark:text-[#E5C158]'
                          : 'text-[#A8A29E] hover:text-[#1C1B18] dark:hover:text-[#F5F3EE]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      <span>{isBookmarked ? 'محفوظ' : 'حفظ'}</span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-6 verse-hemistich text-xl text-[#1C1B18] dark:text-[#F5F3EE]">
                  <span>{v.sadr}</span>
                  <span className="md:text-left">{v.ajuz}</span>
                </div>
                <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#B8B5AE]">
                  {v.note}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
