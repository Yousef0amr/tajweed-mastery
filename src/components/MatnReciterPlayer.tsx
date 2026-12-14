import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Headphones,
  Loader2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import { BookId } from '../types';
import { getRecitersForBook } from '../data/recitersData';
import { stopArabicAudio } from '../utils/ttsPlayer';

interface MatnReciterPlayerProps {
  bookId: BookId;
  chapterId: string;
  chapterTitle: string;
  accentName: 'emerald' | 'lapis';
  externalPauseSignal?: number;
  onStartPlayback?: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MatnReciterPlayer({
  bookId,
  chapterId,
  chapterTitle,
  accentName,
  externalPauseSignal = 0,
  onStartPlayback,
}: MatnReciterPlayerProps) {
  const reciters = getRecitersForBook(bookId);
  const [selectedReciterId, setSelectedReciterId] = useState<string>(reciters[0]?.id || '');
  const [scope, setScope] = useState<'chapter' | 'full'>('chapter');
  const [subTrackIndex, setSubTrackIndex] = useState<number>(0);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoPlayNextRef = useRef<boolean>(false);

  // Ensure selected reciter matches the active book
  const activeReciter =
    reciters.find((r) => r.id === selectedReciterId) || reciters[0];

  const chapterTracks = activeReciter?.chapterTracks?.[chapterId] || [];
  const hasChapterAudio = chapterTracks.length > 0;
  const effectiveScope: 'chapter' | 'full' = hasChapterAudio ? scope : 'full';
  const safeSubTrackIdx = Math.min(subTrackIndex, Math.max(0, chapterTracks.length - 1));

  const currentTrackUrl =
    effectiveScope === 'chapter' && hasChapterAudio
      ? chapterTracks[safeSubTrackIdx].url
      : activeReciter?.fullUrl || '';

  const currentTrackLabel =
    effectiveScope === 'chapter' && hasChapterAudio
      ? chapterTracks[safeSubTrackIdx].label
      : `${activeReciter?.title || ''}`;

  // Reset reciter when switching between Tuhfah and Jazariyyah
  useEffect(() => {
    const bookReciters = getRecitersForBook(bookId);
    if (bookReciters.length > 0 && !bookReciters.some((r) => r.id === selectedReciterId)) {
      setSelectedReciterId(bookReciters[0].id);
    }
  }, [bookId, selectedReciterId]);

  // Reset sub-track index when chapter or reciter changes
  useEffect(() => {
    setSubTrackIndex(0);
    setErrorMsg(null);
  }, [chapterId, activeReciter?.id]);

  // Pause reciter player whenever per-verse TTS starts externally
  useEffect(() => {
    if (externalPauseSignal > 0 && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, [externalPauseSignal]);

  // Keep playbackRate synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, currentTrackUrl]);

  // Reload audio element when track URL changes
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg(null);
    el.load();

    if (autoPlayNextRef.current) {
      autoPlayNextRef.current = false;
      setIsLoading(true);
      void el.play().catch(() => {
        setIsLoading(false);
        setIsPlaying(false);
      });
    }
  }, [currentTrackUrl]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el || !currentTrackUrl) return;

    if (!el.paused) {
      el.pause();
      return;
    }

    stopArabicAudio();
    onStartPlayback?.();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      el.playbackRate = playbackRate;
      await el.play();
    } catch {
      setIsLoading(false);
      setIsPlaying(false);
      setErrorMsg('تعذّر تشغيل التسجيل الآن. يمكنك تجربة قارئ آخر أو المحاولة بعد قليل.');
    }
  };

  const handleSeek = (value: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = value;
    setCurrentTime(value);
  };

  const handleRestart = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    setCurrentTime(0);
  };

  const handleCycleSpeed = () => {
    const speeds = [0.8, 1, 1.15, 1.3];
    const nextIdx = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    setPlaybackRate(speeds[nextIdx]);
  };

  const isEmerald = accentName === 'emerald';
  const primaryBtnClass = isEmerald
    ? 'bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#08241C]'
    : 'bg-[#1D4273] hover:bg-[#16335A] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] text-white';
  const activeTabClass = isEmerald
    ? 'bg-[#0F5C4D] text-white border-[#0F5C4D] dark:bg-[#10B981] dark:text-[#08241C] dark:border-[#10B981]'
    : 'bg-[#1D4273] text-white border-[#1D4273] dark:bg-[#3B82F6] dark:text-white dark:border-[#3B82F6]';
  const accentTextClass = isEmerald
    ? 'text-[#0F5C4D] dark:text-[#34D399]'
    : 'text-[#1D4273] dark:text-[#60A5FA]';

  if (!activeReciter) return null;

  return (
    <section
      aria-label="الاستماع للمتن بصوت القراء"
      className="rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] p-5 sm:p-6 space-y-5"
    >
      {/* Hidden native HTML5 Audio Element */}
      <audio
        ref={audioRef}
        src={currentTrackUrl}
        preload="none"
        loop={isLooping && (effectiveScope === 'full' || chapterTracks.length <= 1)}
        onLoadStart={() => {
          if (isPlaying) setIsLoading(true);
        }}
        onWaiting={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onPlaying={() => {
          setIsLoading(false);
          setIsPlaying(true);
        }}
        onPause={() => {
          setIsLoading(false);
          setIsPlaying(false);
        }}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onEnded={() => {
          if (effectiveScope === 'chapter' && safeSubTrackIdx < chapterTracks.length - 1) {
            autoPlayNextRef.current = true;
            setSubTrackIndex((prev) => prev + 1);
          } else if (isLooping && effectiveScope === 'chapter' && chapterTracks.length > 1) {
            autoPlayNextRef.current = true;
            setSubTrackIndex(0);
          } else {
            setIsPlaying(false);
          }
        }}
        onError={() => {
          setIsLoading(false);
          setIsPlaying(false);
          setErrorMsg('تعذّر تحميل الصوت من الخادم الخارجي؛ جرّب قارئًا آخر أو استمع للأبيات منفردةً بالأسفل.');
        }}
      />

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${accentTextClass}`}>
            <Headphones className="w-4 h-4" />
            <span>الاستماع الصوتي لقُرّاء {bookId === 'tuhfah' ? 'تحفة الأطفال' : 'المقدمة الجزرية'}</span>
          </div>
          <h3 className="font-amiri text-xl sm:text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
            اختر القارئ واستمع للباب أو المتن كاملًا
          </h3>
        </div>

        {/* Scope switcher when selected reciter has chapter-by-chapter audio */}
        {hasChapterAudio && (
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B]">
            <button
              type="button"
              onClick={() => setScope('chapter')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                effectiveScope === 'chapter'
                  ? 'bg-white dark:bg-[#111418] text-[#1C1B18] dark:text-[#F5F3EE]'
                  : 'text-[#57534E] dark:text-[#A3A19C]'
              }`}
            >
              هذا الباب ({chapterTitle})
            </button>
            <button
              type="button"
              onClick={() => setScope('full')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                effectiveScope === 'full'
                  ? 'bg-white dark:bg-[#111418] text-[#1C1B18] dark:text-[#F5F3EE]'
                  : 'text-[#57534E] dark:text-[#A3A19C]'
              }`}
            >
              المتن كاملًا
            </button>
          </div>
        )}
      </div>

      {/* Reciter Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {reciters.map((reciter) => {
          const isSelected = reciter.id === activeReciter.id;
          const supportsChapter = !!reciter.chapterTracks?.[chapterId]?.length;
          return (
            <button
              key={reciter.id}
              type="button"
              onClick={() => {
                setSelectedReciterId(reciter.id);
                if (reciter.chapterTracks?.[chapterId]?.length) {
                  setScope('chapter');
                }
              }}
              className={`text-right p-3 rounded-lg border transition-colors space-y-1 cursor-pointer ${
                isSelected
                  ? activeTabClass
                  : 'bg-[#FAFAF8] dark:bg-[#111418] text-[#1C1B18] dark:text-[#F1EFEA] border-[#E4E2DC] dark:border-[#2A313C] hover:border-[#0F5C4D]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-amiri text-base font-bold leading-snug">
                  {reciter.name}
                </span>
                <span
                  className={`text-[10px] tabular-nums shrink-0 ${
                    isSelected ? 'opacity-90' : 'text-[#78716C] dark:text-[#9CA3AF]'
                  }`}
                >
                  {reciter.durationLabel}
                </span>
              </div>
              <p
                className={`text-[11px] leading-snug ${
                  isSelected ? 'opacity-90' : 'text-[#78716C] dark:text-[#9CA3AF]'
                }`}
              >
                {supportsChapter ? 'مقسّم على الأبواب + المتن كاملًا' : 'تسجيل المتن كاملًا'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Optional sub-track pills for multi-part chapters (e.g. باب همز الوصل + الوقف + الخاتمة) */}
      {effectiveScope === 'chapter' && chapterTracks.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#78716C] dark:text-[#9CA3AF]">مقاطع هذا الباب:</span>
          {chapterTracks.map((track, idx) => (
            <button
              key={track.url}
              type="button"
              onClick={() => {
                autoPlayNextRef.current = isPlaying;
                setSubTrackIndex(idx);
              }}
              className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                safeSubTrackIdx === idx
                  ? activeTabClass
                  : 'bg-[#FAFAF8] dark:bg-[#111418] text-[#44403C] dark:text-[#D6D3CD] border-[#E4E2DC] dark:border-[#2A313C]'
              }`}
            >
              {(idx + 1).toLocaleString('ar-EG')}. {track.label}
            </button>
          ))}
        </div>
      )}

      {/* Playback Controls & Progress Bar */}
      <div className="rounded-lg bg-[#FAFAF8] dark:bg-[#111418] border border-[#ECEAE4] dark:border-[#232933] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => void togglePlay()}
              aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
              className={`w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${primaryBtnClass}`}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 translate-x-[-1px]" />
              )}
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1C1B18] dark:text-[#F5F3EE] truncate">
                {activeReciter.name}
              </p>
              <p className="text-xs text-[#78716C] dark:text-[#9CA3AF] truncate">
                {currentTrackLabel} · {activeReciter.styleNote}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleRestart}
              title="إعادة من البداية"
              aria-label="إعادة من البداية"
              className="w-8 h-8 rounded-lg border border-[#E4E2DC] dark:border-[#2A313C] inline-flex items-center justify-center text-[#57534E] dark:text-[#A3A19C] hover:text-[#1C1B18] dark:hover:text-[#F5F3EE] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsLooping((prev) => !prev)}
              title={isLooping ? 'إيقاف التكرار' : 'تكرار للحفظ'}
              aria-label={isLooping ? 'إيقاف التكرار' : 'تكرار للحفظ'}
              className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                isLooping
                  ? activeTabClass
                  : 'border-[#E4E2DC] dark:border-[#2A313C] text-[#57534E] dark:text-[#A3A19C] hover:text-[#1C1B18] dark:hover:text-[#F5F3EE]'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>تكرار</span>
            </button>
            <button
              type="button"
              onClick={handleCycleSpeed}
              title="تغيير سرعة القراءة"
              className="px-2.5 h-8 rounded-lg border border-[#E4E2DC] dark:border-[#2A313C] text-xs font-semibold tabular-nums text-[#44403C] dark:text-[#D6D3CD] hover:bg-[#ECEAE4] dark:hover:bg-[#1B212B] cursor-pointer"
            >
              {playbackRate}×
            </button>
          </div>
        </div>

        {/* Seek slider */}
        <div className="flex items-center gap-3">
          <span className="text-[11px] tabular-nums text-[#78716C] dark:text-[#9CA3AF] w-10 text-center shrink-0">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={Math.min(currentTime, duration || 100)}
            onChange={(e) => handleSeek(Number(e.target.value))}
            disabled={!duration}
            aria-label="موضع الاستماع"
            className="flex-1 accent-[#0F5C4D] dark:accent-[#34D399] cursor-pointer disabled:opacity-40"
          />
          <span className="text-[11px] tabular-nums text-[#78716C] dark:text-[#9CA3AF] w-10 text-center shrink-0">
            {duration > 0 ? formatTime(duration) : activeReciter.durationLabel}
          </span>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 text-xs text-[#991B1B] dark:text-[#FCA5A5] pt-1">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>
    </section>
  );
}
