import { useState } from 'react';
import { ArrowLeft, BookOpen, Compass, Moon, Sun, Volume2 } from 'lucide-react';
import { ActiveSection, BookId } from '../types';
import { TUHFAH_CHAPTERS, TUHFAH_META } from '../data/tuhfahData';
import { JAZARIYYAH_CHAPTERS, JAZARIYYAH_META } from '../data/jazariyyahData';
import { TATIMMAT_CHAPTERS, TATIMMAT_META } from '../data/tatimmatData';

interface HomeViewProps {
  onOpenBook: (bookId: BookId, chapterId?: string) => void;
  onNavigate: (section: ActiveSection) => void;
  completedChapters: string[];
  bookmarkedCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function HomeView({
  onOpenBook,
  onNavigate,
  completedChapters,
  bookmarkedCount,
  darkMode,
  onToggleDarkMode,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [tuhfahImgFailed, setTuhfahImgFailed] = useState(false);
  const [jazariyyahImgFailed, setJazariyyahImgFailed] = useState(false);

  const tuhfahDone = TUHFAH_CHAPTERS.filter((c) => completedChapters.includes(c.id)).length;
  const jazariyyahDone = JAZARIYYAH_CHAPTERS.filter((c) => completedChapters.includes(c.id)).length;
  const tatimmatDone = TATIMMAT_CHAPTERS.filter((c) => completedChapters.includes(c.id)).length;
  const totalChapters =
    TUHFAH_CHAPTERS.length + JAZARIYYAH_CHAPTERS.length + TATIMMAT_CHAPTERS.length;
  const totalDone = tuhfahDone + jazariyyahDone + tatimmatDone;

  return (
    <div className="space-y-20 pb-20">
      {/* Subtle utility strip below header for theme preference & study status */}
      <div className="border-b border-[#E4E2DC] dark:border-[#252B34] bg-[#F3F2EE]/60 dark:bg-[#161B22]/80">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#57534E] dark:text-[#A3A19C]">
          <div className="flex items-center gap-2.5">
            <span>مجلس التجويد القصصي</span>
            <span aria-hidden="true">·</span>
            <span>تحفة الأطفال للجمزوري والمقدمة الجزرية لابن الجزري</span>
            {bookmarkedCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('index')}
                  className="text-[#0F5C4D] dark:text-[#34D399] hover:underline cursor-pointer"
                >
                  الأبيات المحفوظة ({bookmarkedCount})
                </button>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#44403C] dark:text-[#D6D3CD] hover:text-[#0F5C4D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
          </button>
        </div>
      </div>

      {/* Hero Section: Balanced 2-column split (items-stretch) */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8 py-2">
            <div className="space-y-5">
              <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
                منظومتان كاملتان · ١٧٠ بيتًا مشكولًا · ٢٧ حكاية وبابًا شاملًا للتجويد وحفص
              </p>

              <h1
                className="font-amiri text-4xl sm:text-5xl lg:text-[3.35rem] font-bold leading-[1.3] text-[#1C1B18] dark:text-[#F5F3EE]"
                style={{ textWrap: 'balance' }}
              >
                حكايات التحفة والجزرية في رحلةٍ هادئة لإتقان التلاوة
              </h1>

              <p className="text-base sm:text-lg leading-[1.85] text-[#44403C] dark:text-[#C8C5BE] max-w-xl">
                كما تُروى العلوم في مجالس الشيوخ برفقٍ وتشويق؛ هنا تجد شرحًا قصصيًا مبسّطًا لمتني{' '}
                <strong className="font-semibold text-[#1C1B18] dark:text-[#F5F3EE]">تحفة الأطفال</strong> و
                <strong className="font-semibold text-[#1C1B18] dark:text-[#F5F3EE]">المقدمة الجزرية</strong>، مع الأبيات الكاملة مضبوطةً بالشكل، ومختبرٍ تفاعلي لمخارج الحروف وأحكام التجويد.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onOpenBook('tuhfah')}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:text-[#08241C] dark:hover:bg-[#34D399] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>ابدأ حكايات التحفة</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenBook('jazariyyah')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1D4273] dark:text-[#93C5FD] border border-[#D6D3CD] dark:border-[#2F3744] hover:bg-[#F3F2EE] dark:hover:bg-[#1B222C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>ادخل إلى الجزرية</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-[#E4E2DC] dark:border-[#262D37] bg-[#F3F2EE] dark:bg-[#181D24]">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_manuscript_halqah_1796640614158.jpg"
                  alt="مخطوطة عربية كلاسيكية مفتوحة على رحل خشبي مع قلم قصب ومحبرة نحاسية في ضوء الصباح"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F3F2EE] to-[#E6E2D8] dark:from-[#181D24] dark:to-[#111418]">
                  <BookOpen className="w-12 h-12 text-[#0F5C4D] dark:text-[#34D399] mb-4" />
                  <p className="font-amiri text-2xl text-[#1C1B18] dark:text-[#F1EFEA]">
                    مَجْلِس التُّحْفَةِ وَالْجَزَرِيَّةِ
                  </p>
                </div>
              )}
            </div>
            <p className="mt-2.5 text-xs font-amiri italic text-[#78716C] dark:text-[#9CA3AF]">
              لوحة ١ — على خطى مجالس الإقراء الكلاسيكية في طنطا ودمشق، حيث يُلقَّن المتن مقرونًا بالحكاية والضبط.
            </p>
          </div>
        </div>

        {/* Full-width 4-column editorial KPI row below hero split */}
        <div className="mt-12 pt-8 border-t border-[#E4E2DC] dark:border-[#252B34] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-1">
            <p className="font-amiri text-3xl font-bold text-[#0F5C4D] dark:text-[#34D399] tabular-nums">
              ٦١ بيتًا
            </p>
            <p className="text-xs text-[#57534E] dark:text-[#A3A19C]">
              تحفة الأطفال كاملة في ٩ حكايات
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-amiri text-3xl font-bold text-[#1D4273] dark:text-[#60A5FA] tabular-nums">
              ١٠٩ أبيات
            </p>
            <p className="text-xs text-[#57534E] dark:text-[#A3A19C]">
              المقدمة الجزرية كاملة في ١٢ حكاية
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-amiri text-3xl font-bold text-[#9A742E] dark:text-[#E5C158] tabular-nums">
              ١٧ مخرجًا
            </p>
            <p className="text-xs text-[#57534E] dark:text-[#A3A19C]">
              خريطة تفاعلية للصوت والصفات
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-amiri text-3xl font-bold text-[#1C1B18] dark:text-[#F1EFEA] tabular-nums">
              {totalDone} / {totalChapters}
            </p>
            <p className="text-xs text-[#57534E] dark:text-[#A3A19C]">
              حكاية أتممتَ قراءتها حتى الآن
            </p>
          </div>
        </div>
      </section>

      {/* Two Books Showcase */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E2DC] dark:border-[#252B34] pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
              ٠١. المنظومتان الأساسيتان
            </p>
            <h2 className="font-amiri text-3xl sm:text-4xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
              اختر كتابك وابدأ القراءة
            </h2>
          </div>
          <p className="text-sm text-[#57534E] dark:text-[#A3A19C] max-w-md">
            يبدأ طالب التجويد عادةً بـ «تحفة الأطفال» لإتقان النون والميم والمدود، ثم يرتقي إلى «المقدمة الجزرية» لإحكام المخارج والصفات والوقف والابتداء.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tuhfah Card */}
          <article className="flex flex-col rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] overflow-hidden transition-colors hover:border-[#0F5C4D]/50 dark:hover:border-[#34D399]/50">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F2EE] dark:bg-[#1D242E] border-b border-[#E4E2DC] dark:border-[#262D37]">
              {!tuhfahImgFailed ? (
                <img
                  src={TUHFAH_META.coverImage}
                  alt="زخرفة مخطوطة كلاسيكية خضراء وذهبية لمتن تحفة الأطفال"
                  referrerPolicy="no-referrer"
                  onError={() => setTuhfahImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <span className="font-amiri text-3xl text-[#0F5C4D] dark:text-[#34D399]">
                    تحفة الأطفال
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <p className="text-xs text-[#57534E] dark:text-[#A3A19C]">
                  المستوى الأول · {TUHFAH_META.author} · {TUHFAH_META.verseCount} بيتًا
                </p>
                <h3 className="font-amiri text-2xl sm:text-3xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                  {TUHFAH_META.shortTitle}
                </h3>
                <p className="text-sm leading-[1.85] text-[#44403C] dark:text-[#C8C5BE]">
                  {TUHFAH_META.introStory}
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-[#ECEAE4] dark:border-[#252B34]">
                <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-[#A3A19C]">
                  <span>تقدّمك في التحفة</span>
                  <span className="tabular-nums font-medium text-[#0F5C4D] dark:text-[#34D399]">
                    {tuhfahDone} من {TUHFAH_CHAPTERS.length} حكايات
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#ECEAE4] dark:bg-[#252B34] overflow-hidden">
                  <div
                    className="h-full bg-[#0F5C4D] dark:bg-[#34D399] transition-all duration-300"
                    style={{ width: `${(tuhfahDone / TUHFAH_CHAPTERS.length) * 100}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBook('tuhfah')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-semibold text-white bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:text-[#08241C] dark:hover:bg-[#34D399] rounded-lg transition-colors cursor-pointer"
                >
                  <span>افتح حكايات التحفة</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>

          {/* Jazariyyah Card */}
          <article className="flex flex-col rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] overflow-hidden transition-colors hover:border-[#1D4273]/50 dark:hover:border-[#60A5FA]/50">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F2EE] dark:bg-[#1D242E] border-b border-[#E4E2DC] dark:border-[#262D37]">
              {!jazariyyahImgFailed ? (
                <img
                  src={JAZARIYYAH_META.coverImage}
                  alt="زخرفة هندسية لازوردية وذهبية لمتن المقدمة الجزرية"
                  referrerPolicy="no-referrer"
                  onError={() => setJazariyyahImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <span className="font-amiri text-3xl text-[#1D4273] dark:text-[#60A5FA]">
                    المقدمة الجزرية
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <p className="text-xs text-[#57534E] dark:text-[#A3A19C]">
                  المستوى الثاني · {JAZARIYYAH_META.author} · {JAZARIYYAH_META.verseCount} أبيات
                </p>
                <h3 className="font-amiri text-2xl sm:text-3xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                  {JAZARIYYAH_META.shortTitle}
                </h3>
                <p className="text-sm leading-[1.85] text-[#44403C] dark:text-[#C8C5BE]">
                  {JAZARIYYAH_META.introStory}
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-[#ECEAE4] dark:border-[#252B34]">
                <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-[#A3A19C]">
                  <span>تقدّمك في الجزرية</span>
                  <span className="tabular-nums font-medium text-[#1D4273] dark:text-[#60A5FA]">
                    {jazariyyahDone} من {JAZARIYYAH_CHAPTERS.length} حكايات
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#ECEAE4] dark:bg-[#252B34] overflow-hidden">
                  <div
                    className="h-full bg-[#1D4273] dark:bg-[#60A5FA] transition-all duration-300"
                    style={{ width: `${(jazariyyahDone / JAZARIYYAH_CHAPTERS.length) * 100}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBook('jazariyyah')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-semibold text-white bg-[#1D4273] hover:bg-[#16335A] dark:bg-[#3B82F6] dark:text-white dark:hover:bg-[#60A5FA] rounded-lg transition-colors cursor-pointer"
                >
                  <span>افتح حكايات الجزرية</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        </div>

        {/* Tatimmat & Hafs Completions Horizontal Showcase Card */}
        <article className="rounded-xl border border-[#D8C9A3] dark:border-[#4A3F26] bg-[#FAF6EC]/80 dark:bg-[#1A1710] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold text-[#9A742E] dark:text-[#E5C158]">
              المستوى التكميلي · {TATIMMAT_META.chapterCount} مباحث شاملة لرواية حفص عن عاصم
            </p>
            <h3 className="font-amiri text-2xl sm:text-3xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
              {TATIMMAT_META.title}
            </h3>
            <p className="text-sm leading-[1.85] text-[#44403C] dark:text-[#C8C5BE]">
              {TATIMMAT_META.introStory}
            </p>
            <p className="text-xs text-[#78716C] dark:text-[#A3A19C]">
              الاستعاذة والبسملة · مراتب القراءة واللحن · التقاء الساكنين · السكتات الأربع · الإمالة والتسهيل والإشمام والألفات السبع · النبر وإتمام الحركات
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0 min-w-[210px]">
            <div className="text-xs text-[#57534E] dark:text-[#A3A19C] tabular-nums">
              أتممتَ <strong className="text-[#9A742E] dark:text-[#E5C158]">{tatimmatDone}</strong> من {TATIMMAT_CHAPTERS.length} مباحث
            </div>
            <button
              type="button"
              onClick={() => onOpenBook('tatimmat')}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-semibold text-white bg-[#9A742E] hover:bg-[#7D5D23] dark:bg-[#D9A74A] dark:text-[#1C1508] dark:hover:bg-[#E5C158] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>افتح تتمات التجويد وحفص</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </article>
      </section>

      {/* Interactive Labs & Practice Showcase */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#E4E2DC] dark:border-[#252B34] pb-5 space-y-1.5">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
            ٠٢. التطبيق العملي التفاعلي
          </p>
          <h2 className="font-amiri text-3xl sm:text-4xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
            مختبرات الفهم والتدريب الحي
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <Compass className="w-5 h-5 text-[#1D4273] dark:text-[#60A5FA]" />
              <h3 className="font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                خريطة مخارج وصفات الحروف
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#B8B5AE]">
                استكشف المخارج الخمسة الرئيسية السبعة عشر الفرعية على رسمٍ تفاعلي لجهاز النطق، وتعرّف على صفات كل حرف وبيته من الجزرية.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4273] dark:text-[#60A5FA] hover:underline cursor-pointer"
            >
              <span>افتح خريطة المخارج</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <Volume2 className="w-5 h-5 text-[#0F5C4D] dark:text-[#34D399]" />
              <h3 className="font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                النون والميم واللام وميزان المدود
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#B8B5AE]">
                اختبر أي حرف هجائي بعد النون والميم الساكنتين ولام «أل»، وتدرّب عمليًا على عدّ حركات المدود (٢ و٤ و٥ و٦ حركات) بإيقاع منتظم.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F5C4D] dark:text-[#34D399] hover:underline cursor-pointer"
            >
              <span>جرّب المختبر الصوتي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <BookOpen className="w-5 h-5 text-[#9A742E] dark:text-[#E5C158]" />
              <h3 className="font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                اختبارات المجلس التطبيقية
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#B8B5AE]">
                اختبر إتقانك في ٢٦ مسألة تطبيقية شاملة لأبواب التحفة والجزرية وتتمات حفص مع شواهد الأبيات وشرح فوري لكل إجابة.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9A742E] dark:text-[#E5C158] hover:underline cursor-pointer"
            >
              <span>ابدأ الاختبار الآن</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Stories Strip — Direct entry into iconic chapters */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="border-b border-[#E4E2DC] dark:border-[#252B34] pb-4 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
              ٠٣. مختارات من المجالس
            </p>
            <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
              حكايات يبدأ بها معظم الطلاب
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('index')}
            className="text-sm font-medium text-[#0F5C4D] dark:text-[#34D399] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            تصفّح الفهرس الكامل
          </button>
        </div>

        <div className="divide-y divide-[#E4E2DC] dark:divide-[#252B34] border-y border-[#E4E2DC] dark:border-[#252B34]">
          {[
            TUHFAH_CHAPTERS[1],
            TUHFAH_CHAPTERS[8],
            JAZARIYYAH_CHAPTERS[1],
            JAZARIYYAH_CHAPTERS[2],
          ].map((chapter) => (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onOpenBook(chapter.bookId, chapter.id)}
              className="w-full text-right py-5 px-2 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F3F2EE]/70 dark:hover:bg-[#181D24] transition-colors cursor-pointer group"
            >
              <div className="space-y-1">
                <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                  {chapter.bookId === 'tuhfah' ? 'تحفة الأطفال' : 'المقدمة الجزرية'} · {chapter.chapterLabel} · {chapter.verseRange}
                </p>
                <h3 className="font-amiri text-xl font-bold text-[#1C1B18] dark:text-[#F5F3EE] group-hover:text-[#0F5C4D] dark:group-hover:text-[#34D399] transition-colors">
                  {chapter.title} — {chapter.storyTitle}
                </h3>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#57534E] dark:text-[#A3A19C] shrink-0">
                <span>{chapter.readTime}</span>
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
