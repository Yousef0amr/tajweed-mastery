import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { BookId } from '../types';

type QuizFilter = 'all' | BookId;

export default function QuizView() {
  const [filter, setFilter] = useState<QuizFilter>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions =
    filter === 'all'
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.bookId === filter);

  const currentQuestion = questions[currentIdx] || questions[0];

  const handleFilterChange = (nextFilter: QuizFilter) => {
    setFilter(nextFilter);
    setCurrentIdx(0);
    setSelectedOption(null);
    setShowHint(false);
    setScore(0);
    setFinished(false);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setShowHint(false);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setShowHint(false);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8 py-10 pb-20 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E2DC] dark:border-[#252B34] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
            اختبر فهمك في المجلس · أسئلة تطبيقية
          </p>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
            اختبارات التحفة والجزرية
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B] self-start sm:self-auto">
          {[
            { id: 'all' as QuizFilter, label: `الكل (${QUIZ_QUESTIONS.length.toLocaleString('ar-EG')})` },
            {
              id: 'tuhfah' as QuizFilter,
              label: `التحفة (${QUIZ_QUESTIONS.filter((q) => q.bookId === 'tuhfah').length.toLocaleString('ar-EG')})`,
            },
            {
              id: 'jazariyyah' as QuizFilter,
              label: `الجزرية (${QUIZ_QUESTIONS.filter((q) => q.bookId === 'jazariyyah').length.toLocaleString('ar-EG')})`,
            },
            {
              id: 'tatimmat' as QuizFilter,
              label: `التتمات (${QUIZ_QUESTIONS.filter((q) => q.bookId === 'tatimmat').length.toLocaleString('ar-EG')})`,
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleFilterChange(item.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === item.id
                  ? 'bg-white dark:bg-[#111418] text-[#1C1B18] dark:text-[#F5F3EE]'
                  : 'text-[#57534E] dark:text-[#A3A19C]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {!finished ? (
        <div className="rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] p-6 sm:p-8 space-y-6">
          {/* Progress header */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-[#A3A19C]">
              <span>
                {currentQuestion.bookId === 'tuhfah'
                  ? 'تحفة الأطفال'
                  : currentQuestion.bookId === 'jazariyyah'
                    ? 'المقدمة الجزرية'
                    : 'تتمات التجويد وحفص'}{' '}
                · {currentQuestion.topic}
              </span>
              <span className="tabular-nums font-medium">
                السؤال {currentIdx + 1} من {questions.length} · النتيجة: {score}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#ECEAE4] dark:bg-[#252B34] overflow-hidden">
              <div
                className="h-full bg-[#0F5C4D] dark:bg-[#34D399] transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question prose */}
          <div className="space-y-4">
            <h2 className="font-amiri text-2xl sm:text-3xl font-bold leading-snug text-[#1C1B18] dark:text-[#F5F3EE]">
              {currentQuestion.question}
            </h2>

            {currentQuestion.verseHint && (
              <div>
                {!showHint ? (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A742E] dark:text-[#E5C158] hover:underline cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>أظهر شاهدًا مساعدًا من المتن</span>
                  </button>
                ) : (
                  <div className="p-4 rounded-lg bg-[#FAF6EC] dark:bg-[#1D1A13] border border-[#D8C9A3] dark:border-[#4A3F26]">
                    <p className="text-xs font-semibold text-[#9A742E] dark:text-[#E5C158] mb-1">
                      شاهد من المتن:
                    </p>
                    <p className="font-amiri text-lg text-[#1C1B18] dark:text-[#F5F3EE]">
                      «{currentQuestion.verseHint}»
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              const answered = selectedOption !== null;

              let stateStyle =
                'border-[#E4E2DC] dark:border-[#2A313C] bg-[#FAFAF8] dark:bg-[#111418] hover:border-[#0F5C4D] dark:hover:border-[#34D399]';
              if (answered) {
                if (isCorrect) {
                  stateStyle =
                    'border-[#0F5C4D] dark:border-[#34D399] bg-[#0F5C4D]/10 dark:bg-[#34D399]/15 text-[#0F5C4D] dark:text-[#6EE7B7]';
                } else if (isSelected) {
                  stateStyle =
                    'border-[#B91C1C] dark:border-[#F87171] bg-[#B91C1C]/10 dark:bg-[#F87171]/15 text-[#991B1B] dark:text-[#FCA5A5]';
                } else {
                  stateStyle =
                    'border-[#E4E2DC] dark:border-[#252B34] bg-[#FAFAF8]/60 dark:bg-[#111418]/60 opacity-65';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-right p-4 rounded-xl border text-sm sm:text-base font-medium flex items-center justify-between gap-3 transition-colors ${
                    answered ? 'cursor-default' : 'cursor-pointer'
                  } ${stateStyle}`}
                >
                  <span>{option}</span>
                  {answered && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>صحيح</span>
                    </span>
                  )}
                  {answered && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                      <XCircle className="w-4 h-4" />
                      <span>غير دقيق</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation & Next Button */}
          {selectedOption !== null && (
            <div className="pt-5 border-t border-[#ECEAE4] dark:border-[#252B34] space-y-4">
              <div className="p-4 rounded-lg bg-[#FAFAF8] dark:bg-[#111418] border border-[#E4E2DC] dark:border-[#262D37] space-y-1">
                <p className="text-xs font-semibold text-[#0F5C4D] dark:text-[#34D399]">
                  التوضيح العلمي:
                </p>
                <p className="text-sm leading-relaxed text-[#44403C] dark:text-[#C8C5BE]">
                  {currentQuestion.explanation}
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:text-[#08241C] rounded-lg transition-colors cursor-pointer"
                >
                  {currentIdx + 1 < questions.length ? 'السؤال التالي' : 'عرض النتيجة النهائية'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] p-8 sm:p-10 text-center space-y-6">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
            انتهى المجلس الاختباري
          </p>
          <h2 className="font-amiri text-4xl font-bold text-[#1C1B18] dark:text-[#F5F3EE] tabular-nums">
            نتيجتك: {score} من {questions.length}
          </h2>
          <p className="text-base text-[#44403C] dark:text-[#C8C5BE] max-w-lg mx-auto leading-relaxed">
            {score === questions.length
              ? 'إتقان رائع! أحطت بمسائل هذا المجلس بدقة ووعي، فتح الله عليك وزادك علمًا.'
              : score >= Math.ceil(questions.length * 0.7)
                ? 'أداء ممتاز ومبشّر! راجع الحكايات التي أخطأت فيها لتثبيت القواعد والشواهد.'
                : 'بداية طيبة! تصفّح حكايات التحفة والجزرية والمختبر التفاعلي ثم أعد المحاولة لتجد فرقًا واضحًا.'}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:text-[#08241C] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>أعد الاختبار</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
