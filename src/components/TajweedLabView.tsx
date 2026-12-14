import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ARABIC_TEST_LETTERS,
  LETTER_PROFILES,
  MADD_TYPES,
  MAKHRAJ_REGIONS,
  analyzeLamAl,
  analyzeMeemSakinah,
  analyzeNunSakinah,
} from '../data/labData';
import { MakhrajRegionId } from '../types';
import { TtsMode, playArabicAudio, stopArabicAudio } from '../utils/ttsPlayer';

type LabTab = 'makharij' | 'nun' | 'madd';
type RuleLabMode = 'nun' | 'meem' | 'lam';
type LetterBoardMode = 'region' | 'all';

export default function TajweedLabView() {
  const [activeTab, setActiveTab] = useState<LabTab>('makharij');

  // Makharij Explorer state (default to Jawf Alif or Lisan — let's default to Jawf so the user immediately sees the upgraded Jawf & phonetic card!)
  const [selectedRegion, setSelectedRegion] = useState<MakhrajRegionId>('jawf');
  const [selectedLetter, setSelectedLetter] = useState<string>('ا');
  const [letterBoardMode, setLetterBoardMode] = useState<LetterBoardMode>('region');

  // Audio playback state
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const [audioPlayingId, setAudioPlayingId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Nun / Meem / Lam Sakinah Sandbox state
  const [ruleMode, setRuleMode] = useState<RuleLabMode>('nun');
  const [nunTestLetter, setNunTestLetter] = useState<string>('ب');

  // Madd Beat Trainer state
  const [selectedMaddId, setSelectedMaddId] = useState<string>('lazim');
  const [selectedBeats, setSelectedBeats] = useState<number>(6);
  const [tempoMs, setTempoMs] = useState<number>(520);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentBeat, setCurrentBeat] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const currentProfile =
    LETTER_PROFILES.find((item) => item.letter === selectedLetter) || LETTER_PROFILES[0];
  const currentRegionMeta =
    MAKHRAJ_REGIONS.find((r) => r.id === selectedRegion) || MAKHRAJ_REGIONS[0];
  const regionLetters = LETTER_PROFILES.filter((l) => l.regionId === selectedRegion);
  const displayedLetters = letterBoardMode === 'all' ? LETTER_PROFILES : regionLetters;

  const nunResult =
    ruleMode === 'nun'
      ? analyzeNunSakinah(nunTestLetter)
      : ruleMode === 'meem'
        ? analyzeMeemSakinah(nunTestLetter)
        : analyzeLamAl(nunTestLetter);
  const currentMadd = MADD_TYPES.find((m) => m.id === selectedMaddId) || MADD_TYPES[0];

  const handleStopVoice = () => {
    stopArabicAudio();
    setAudioLoadingId(null);
    setAudioPlayingId(null);
  };

  const handlePlayVoice = (id: string, text: string, mode: TtsMode) => {
    if (audioPlayingId === id || audioLoadingId === id) {
      handleStopVoice();
      return;
    }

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
      onError: (message) => {
        setAudioLoadingId(null);
        setAudioPlayingId(null);
        setAudioError(message);
      },
    });
  };

  const handleSelectRegion = (regionId: MakhrajRegionId) => {
    handleStopVoice();
    setAudioError(null);
    setSelectedRegion(regionId);
    const firstInRegion = LETTER_PROFILES.find((l) => l.regionId === regionId);
    if (firstInRegion) {
      setSelectedLetter(firstInRegion.letter);
    }
  };

  const handleSelectLetter = (letter: string) => {
    handleStopVoice();
    setAudioError(null);
    setSelectedLetter(letter);
    const found = LETTER_PROFILES.find((l) => l.letter === letter);
    if (found) {
      setSelectedRegion(found.regionId);
    }
  };

  const playGentleTone = (beatIndex: number, total: number) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = beatIndex === total ? 523.25 : 392.0;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Audio playback is optional; fail silently if blocked
    }
  };

  const stopMaddTrainer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setCurrentBeat(0);
  };

  const startMaddTrainer = () => {
    stopMaddTrainer();
    handleStopVoice();
    setIsPlaying(true);
    let step = 1;
    setCurrentBeat(1);
    playGentleTone(1, selectedBeats);

    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step > selectedBeats) {
        stopMaddTrainer();
      } else {
        setCurrentBeat(step);
        playGentleTone(step, selectedBeats);
      }
    }, tempoMs);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      stopArabicAudio();
    };
  }, []);

  const handleSelectMadd = (maddId: string) => {
    stopMaddTrainer();
    handleStopVoice();
    setSelectedMaddId(maddId);
    const found = MADD_TYPES.find((m) => m.id === maddId);
    if (found) {
      setSelectedBeats(found.defaultBeats);
    }
  };

  const renderAudioIcon = (id: string, sizeClass = 'w-4 h-4') => {
    if (audioLoadingId === id) {
      return <Loader2 className={`${sizeClass} animate-spin`} />;
    }
    if (audioPlayingId === id) {
      return <Square className={sizeClass} />;
    }
    return <Volume2 className={sizeClass} />;
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header + Segmented Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E4E2DC] dark:border-[#252B34] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
            المختبر التطبيقي الصوتي التفاعلي · ١٧ مخرجًا فرعيًّا · ٣٢ بطاقة صوتيّة
          </p>
          <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
            مختبر مخارج الحروف وأصواتها بالتشكيل الصحيح
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#A3A19C] max-w-2xl">
            استمع للنطق الصحيح لكل حرف ساكنًا ومتحركًا ومشدّدًا، وتعرّف على مخرجه الدقيق على خريطة جهاز النطق مع الأمثلة القرآنية والشواهد من التحفة والجزرية.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="أقسام المختبر"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B] self-start md:self-auto"
        >
          {[
            { id: 'makharij' as LabTab, label: 'مخارج الحروف وأصواتها' },
            { id: 'nun' as LabTab, label: 'النون والميم واللام' },
            { id: 'madd' as LabTab, label: 'ميزان المدود' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => {
                stopMaddTrainer();
                handleStopVoice();
                setAudioError(null);
                setActiveTab(tab.id);
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-[#111418] text-[#1C1B18] dark:text-[#F5F3EE] shadow-sm'
                  : 'text-[#57534E] dark:text-[#A3A19C] hover:text-[#1C1B18] dark:hover:text-[#F5F3EE]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Explicit Audio Error Banner (if TTS fails) */}
      {audioError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-[#FCA5A5] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#2A1417] px-4 py-3 text-xs sm:text-sm text-[#991B1B] dark:text-[#FCA5A5]"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{audioError}</span>
          </div>
          <button
            type="button"
            onClick={() => setAudioError(null)}
            className="text-xs font-semibold underline underline-offset-2 shrink-0 cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* TAB 1: Interactive Vocal Tract Makharij & Sifat Explorer */}
      {activeTab === 'makharij' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Vocal Tract SVG Diagram + Letter Selector (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                    خريطة جهاز النطق (٥ مخارج عامة · ١٧ فرعيًّا)
                  </h2>
                  <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                    اضغط على أي منطقة في الرسم أو اختر حرفًا لإضاءة نقطة مخرجه الدقيقة وسماع نطقه بالتشكيل
                  </p>
                </div>
                <span className="text-xs font-medium text-[#1D4273] dark:text-[#60A5FA]">
                  {currentRegionMeta.name} · {currentRegionMeta.makhrajRange}
                </span>
              </div>

              {/* Clean interactive SVG anatomical vocal tract schematic */}
              <div className="relative rounded-lg bg-[#FAFAF8] dark:bg-[#111418] border border-[#ECEAE4] dark:border-[#232933] p-4 overflow-hidden">
                <svg
                  viewBox="0 0 560 335"
                  className="w-full h-auto max-h-[345px]"
                  role="img"
                  aria-label="رسم تفاعلي لمخارج الحروف الخمسة: الجوف والحلق واللسان والشفتان والخيشوم"
                >
                  {/* Profile silhouette of head/throat */}
                  <path
                    d="M150,35 C225,22 330,28 388,68 C428,96 445,146 436,192 C428,232 418,265 418,312 L270,312 C270,275 268,258 250,245 C215,245 182,238 168,218 C156,200 156,184 148,176 C138,166 130,152 146,136 C134,122 128,108 142,96 C126,80 130,45 150,35 Z"
                    className="fill-[#F3F2EE] dark:fill-[#1B222C] stroke-[#C9C4B8] dark:stroke-[#384252]"
                    strokeWidth="2"
                  />

                  {/* 1. Khayshum (Nasal Cavity) */}
                  <g
                    onClick={() => handleSelectRegion('khayshum')}
                    className="cursor-pointer transition-opacity"
                  >
                    <path
                      d="M152,102 C185,78 260,72 308,96 C322,104 328,120 315,128 C275,122 212,122 152,118 Z"
                      className={
                        selectedRegion === 'khayshum'
                          ? 'fill-[#B45309]/35 stroke-[#B45309] dark:fill-[#F59E0B]/35 dark:stroke-[#F59E0B]'
                          : 'fill-[#E7E5DF] dark:fill-[#252D3A] stroke-[#A8A29E] dark:stroke-[#4B5563] hover:fill-[#B45309]/20'
                      }
                      strokeWidth={selectedRegion === 'khayshum' ? 2.5 : 1.5}
                    />
                    <text
                      x="236"
                      y="107"
                      textAnchor="middle"
                      className="fill-[#1C1B18] dark:fill-[#F1EFEA] text-[13px] font-bold pointer-events-none"
                    >
                      الخيشوم (الغنة)
                    </text>
                  </g>

                  {/* 2. Jawf (Oral & Pharyngeal Cavity Space) */}
                  <g onClick={() => handleSelectRegion('jawf')} className="cursor-pointer">
                    <path
                      d="M168,142 C215,134 282,134 322,158 C340,172 346,204 342,248 L314,248 C316,208 310,184 290,172 C258,158 210,160 168,162 Z"
                      className={
                        selectedRegion === 'jawf'
                          ? 'fill-[#9A742E]/35 stroke-[#9A742E] dark:fill-[#E5C158]/35 dark:stroke-[#E5C158]'
                          : 'fill-[#ECEAE4] dark:fill-[#222934] stroke-[#A8A29E] dark:stroke-[#4B5563] hover:fill-[#9A742E]/20'
                      }
                      strokeWidth={selectedRegion === 'jawf' ? 2.5 : 1.5}
                    />
                    {selectedRegion === 'jawf' && (
                      <path
                        d="M328,244 C330,198 320,168 286,154 C248,144 205,148 160,152"
                        fill="none"
                        className="stroke-[#9A742E] dark:stroke-[#E5C158]"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                      />
                    )}
                    <text
                      x="252"
                      y="153"
                      textAnchor="middle"
                      className="fill-[#1C1B18] dark:fill-[#F1EFEA] text-[12px] font-bold pointer-events-none"
                    >
                      الجوف (ـَا · ـُو · ـِي)
                    </text>
                  </g>

                  {/* 3. Lisan (Tongue) */}
                  <g onClick={() => handleSelectRegion('lisan')} className="cursor-pointer">
                    <path
                      d="M174,186 C205,168 258,164 294,180 C316,192 318,224 296,232 C256,234 206,226 178,208 C168,202 166,192 174,186 Z"
                      className={
                        selectedRegion === 'lisan'
                          ? 'fill-[#1D4273]/35 stroke-[#1D4273] dark:fill-[#60A5FA]/35 dark:stroke-[#60A5FA]'
                          : 'fill-[#E2E6EE] dark:fill-[#242D3B] stroke-[#94A3B8] dark:stroke-[#4B5563] hover:fill-[#1D4273]/20'
                      }
                      strokeWidth={selectedRegion === 'lisan' ? 2.5 : 1.5}
                    />
                    <text
                      x="244"
                      y="212"
                      textAnchor="middle"
                      className="fill-[#1C1B18] dark:fill-[#F1EFEA] text-[13px] font-bold pointer-events-none"
                    >
                      اللسان (١٠ مخارج)
                    </text>
                  </g>

                  {/* 4. Shafatan (Lips) */}
                  <g onClick={() => handleSelectRegion('shafatan')} className="cursor-pointer">
                    <ellipse
                      cx="150"
                      cy="172"
                      rx="22"
                      ry="28"
                      className={
                        selectedRegion === 'shafatan'
                          ? 'fill-[#7C3AED]/30 stroke-[#7C3AED] dark:fill-[#A78BFA]/35 dark:stroke-[#A78BFA]'
                          : 'fill-[#E7E5DF] dark:fill-[#252D3A] stroke-[#A8A29E] dark:stroke-[#4B5563] hover:fill-[#7C3AED]/20'
                      }
                      strokeWidth={selectedRegion === 'shafatan' ? 2.5 : 1.5}
                    />
                    <text
                      x="78"
                      y="176"
                      textAnchor="middle"
                      className="fill-[#1C1B18] dark:fill-[#F1EFEA] text-[13px] font-bold pointer-events-none"
                    >
                      الشفتان
                    </text>
                    <line
                      x1="108"
                      y1="172"
                      x2="128"
                      y2="172"
                      className="stroke-[#78716C] dark:stroke-[#9CA3AF]"
                      strokeDasharray="3 3"
                    />
                  </g>

                  {/* 5. Halq (Throat) */}
                  <g onClick={() => handleSelectRegion('halq')} className="cursor-pointer">
                    <path
                      d="M312,212 L352,212 L352,302 L308,302 C308,270 310,240 312,212 Z"
                      className={
                        selectedRegion === 'halq'
                          ? 'fill-[#0F5C4D]/35 stroke-[#0F5C4D] dark:fill-[#34D399]/35 dark:stroke-[#34D399]'
                          : 'fill-[#E2EAE7] dark:fill-[#1E2B2A] stroke-[#94A3B8] dark:stroke-[#4B5563] hover:fill-[#0F5C4D]/20'
                      }
                      strokeWidth={selectedRegion === 'halq' ? 2.5 : 1.5}
                    />
                    <text
                      x="432"
                      y="258"
                      textAnchor="middle"
                      className="fill-[#1C1B18] dark:fill-[#F1EFEA] text-[13px] font-bold pointer-events-none"
                    >
                      الحلق (٣ مخارج)
                    </text>
                    <line
                      x1="354"
                      y1="254"
                      x2="386"
                      y2="254"
                      className="stroke-[#78716C] dark:stroke-[#9CA3AF]"
                      strokeDasharray="3 3"
                    />
                  </g>

                  {/* Contextual sub-region annotations */}
                  {selectedRegion === 'jawf' && (
                    <g className="text-[11px] fill-[#9A742E] dark:fill-[#E5C158] font-semibold">
                      <text x="450" y="138" textAnchor="middle">مخرج مقدّر للهواء</text>
                      <text x="450" y="156" textAnchor="middle">ـَا · ـُو · ـِي</text>
                    </g>
                  )}

                  {selectedRegion === 'halq' && (
                    <g className="text-[11px] fill-[#0F5C4D] dark:fill-[#34D399] font-medium">
                      <text x="444" y="226" textAnchor="middle">أدنى الحلق: غ خ</text>
                      <text x="444" y="276" textAnchor="middle">وسط الحلق: ع ح</text>
                      <text x="444" y="298" textAnchor="middle">أقصى الحلق: ء هـ</text>
                    </g>
                  )}

                  {selectedRegion === 'shafatan' && (
                    <g className="text-[11px] fill-[#7C3AED] dark:fill-[#A78BFA] font-medium">
                      <text x="74" y="204" textAnchor="middle">بطن الشفة: ف</text>
                      <text x="74" y="222" textAnchor="middle">الشفتان: ب م و</text>
                    </g>
                  )}

                  {/* Active Exact Sub-Makhraj Pinpoint */}
                  <g className="pointer-events-none">
                    <circle
                      cx={currentProfile.mapPoint.x}
                      cy={currentProfile.mapPoint.y}
                      r="11"
                      className="fill-[#0F5C4D]/25 dark:fill-[#34D399]/25"
                    />
                    <circle
                      cx={currentProfile.mapPoint.x}
                      cy={currentProfile.mapPoint.y}
                      r="5.5"
                      className="fill-[#0F5C4D] dark:fill-[#34D399] stroke-white dark:stroke-[#111418]"
                      strokeWidth="2"
                    />
                  </g>

                  {/* Bottom bar caption inside SVG for active exact point */}
                  <rect
                    x="14"
                    y="302"
                    width="245"
                    height="24"
                    rx="6"
                    className="fill-white/90 dark:fill-[#161B22]/90 stroke-[#E4E2DC] dark:stroke-[#2D3644]"
                    strokeWidth="1"
                  />
                  <text
                    x="136"
                    y="318"
                    textAnchor="middle"
                    className="fill-[#0F5C4D] dark:fill-[#34D399] text-[11px] font-bold"
                  >
                    مخرج {currentProfile.makhrajNumber}: {currentProfile.mapPoint.label}
                  </text>
                </svg>
              </div>

              {/* Region Selector Buttons */}
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {MAKHRAJ_REGIONS.map((region) => (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => handleSelectRegion(region.id)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedRegion === region.id
                          ? 'bg-[#1D4273] text-white border-[#1D4273] dark:bg-[#3B82F6] dark:border-[#3B82F6]'
                          : 'bg-[#FAFAF8] dark:bg-[#111418] text-[#44403C] dark:text-[#D6D3CD] border-[#E4E2DC] dark:border-[#2A313C] hover:border-[#1D4273]/50'
                      }`}
                    >
                      {region.name} ({region.subCount})
                    </button>
                  ))}
                </div>

                {/* Region summary note */}
                <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A3A19C] bg-[#FAFAF8] dark:bg-[#111418] border border-[#ECEAE4] dark:border-[#232933] rounded-lg px-3.5 py-2.5">
                  <strong className="text-[#1C1B18] dark:text-[#F1EFEA]">مخرج {currentRegionMeta.name}: </strong>
                  {currentRegionMeta.summary}
                </p>
              </div>

              {/* Letters Board (Active Region OR All 32 Letters / 17 Makharij) */}
              <div className="space-y-3 pt-2 border-t border-[#ECEAE4] dark:border-[#252B34]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
                    {letterBoardMode === 'region'
                      ? `حروف مخرج ${currentRegionMeta.name} (${regionLetters.length}) — اضغط للتفصيل والنطق:`
                      : `جميع حروف المخارج السبعة عشر (${LETTER_PROFILES.length}) مرتبةً من الجوف إلى الخيشوم:`}
                  </p>
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B]">
                    <button
                      type="button"
                      onClick={() => setLetterBoardMode('region')}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                        letterBoardMode === 'region'
                          ? 'bg-white dark:bg-[#111418] text-[#1C1B18] dark:text-[#F5F3EE]'
                          : 'text-[#57534E] dark:text-[#A3A19C]'
                      }`}
                    >
                      المخرج النشط
                    </button>
                    <button
                      type="button"
                      onClick={() => setLetterBoardMode('all')}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                        letterBoardMode === 'all'
                          ? 'bg-white dark:bg-[#111418] text-[#1C1B18] dark:text-[#F5F3EE]'
                          : 'text-[#57534E] dark:text-[#A3A19C]'
                      }`}
                    >
                      كل الحروف (٣٢)
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {displayedLetters.map((item) => {
                    const isSelected = selectedLetter === item.letter;
                    return (
                      <button
                        key={item.letter}
                        type="button"
                        onClick={() => handleSelectLetter(item.letter)}
                        title={`${item.name} — المخرج ${item.makhrajNumber}`}
                        className={`min-w-[52px] h-12 px-3 rounded-lg border transition-colors flex flex-col items-center justify-center leading-none gap-0.5 cursor-pointer ${
                          isSelected
                            ? 'bg-[#0F5C4D] text-white border-[#0F5C4D] dark:bg-[#10B981] dark:text-[#08241C] dark:border-[#10B981]'
                            : 'bg-[#FAFAF8] dark:bg-[#111418] text-[#1C1B18] dark:text-[#F1EFEA] border-[#E4E2DC] dark:border-[#2A313C] hover:border-[#0F5C4D]'
                        }`}
                      >
                        <span className="font-amiri text-xl font-bold">{item.displayLetter}</span>
                        {letterBoardMode === 'all' && (
                          <span
                            className={`text-[9px] tabular-nums ${
                              isSelected
                                ? 'text-white/80 dark:text-[#08241C]/80'
                                : 'text-[#78716C] dark:text-[#9CA3AF]'
                            }`}
                          >
                            م{item.makhrajNumber}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Letter Phonetic Card (بطاقة الحرف الصوتية - Right Panel - 5 cols) */}
          <div className="lg:col-span-5 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] p-6 sm:p-7 space-y-6">
            {/* Card Header + Primary Audio Button */}
            <div className="space-y-4 border-b border-[#ECEAE4] dark:border-[#252B34] pb-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
                    مخرج {currentProfile.regionName} · بطاقة الحرف الصوتية
                  </p>
                  <h3 className="font-amiri text-3xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                    {currentProfile.name}
                  </h3>
                  <p className="text-xs text-[#0F5C4D] dark:text-[#34D399] font-medium">
                    المخرج {currentProfile.makhrajNumber} من ١٧ · {currentProfile.laqab}
                  </p>
                </div>
                <div className="w-16 h-16 rounded-xl bg-[#F3F2EE] dark:bg-[#1D242E] border border-[#E4E2DC] dark:border-[#2D3644] flex items-center justify-center font-amiri text-3xl font-bold text-[#0F5C4D] dark:text-[#34D399] shrink-0">
                  {currentProfile.displayLetter}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  handlePlayVoice(
                    `full-${currentProfile.letter}`,
                    currentProfile.fullSpeakText,
                    'letter'
                  )
                }
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  audioPlayingId === `full-${currentProfile.letter}`
                    ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white'
                    : 'bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#08241C]'
                }`}
              >
                {renderAudioIcon(`full-${currentProfile.letter}`)}
                <span>
                  {audioLoadingId === `full-${currentProfile.letter}`
                    ? 'جارٍ تحضير الصوت بالتشكيل...'
                    : audioPlayingId === `full-${currentProfile.letter}`
                      ? 'إيقاف النطق الصوتي'
                      : `استمع لنطق ${currentProfile.name} بالتشكيل`}
                </span>
              </button>
            </div>

            {/* Interactive Vocalized Articulation Grid (التشكيل الصحيح) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#1C1B18] dark:text-[#F1EFEA]">
                  أصوات الحرف بالتشكيل الصحيح (اضغط للاستماع)
                </p>
                <span className="text-[11px] text-[#78716C] dark:text-[#9CA3AF]">
                  {currentProfile.regionId === 'jawf'
                    ? 'تُمد بحركة مجانسة قبلها'
                    : 'اختبار المخرج بالسكون والحركات'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {currentProfile.vocalizedForms.map((form) => {
                  const btnId = `form-${currentProfile.letter}-${form.text}`;
                  const isActive = audioPlayingId === btnId;
                  const isLoading = audioLoadingId === btnId;
                  return (
                    <button
                      key={form.text}
                      type="button"
                      onClick={() =>
                        handlePlayVoice(btnId, form.speakText || form.text, 'syllable')
                      }
                      className={`p-2.5 rounded-lg border text-center transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        isActive
                          ? 'bg-[#0F5C4D] text-white border-[#0F5C4D] dark:bg-[#10B981] dark:text-[#08241C] dark:border-[#10B981]'
                          : 'bg-[#FAFAF8] dark:bg-[#111418] text-[#1C1B18] dark:text-[#F1EFEA] border-[#E4E2DC] dark:border-[#2A313C] hover:border-[#0F5C4D]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="font-amiri text-2xl font-bold leading-tight">
                          {form.text}
                        </span>
                        {isLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin opacity-80" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 opacity-70" />
                        )}
                      </div>
                      <span
                        className={`text-[11px] leading-tight ${
                          isActive
                            ? 'text-white/90 dark:text-[#08241C]/90'
                            : 'text-[#78716C] dark:text-[#9CA3AF]'
                        }`}
                      >
                        {form.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 text-sm">
              {/* Sub-Makhraj & Articulation Steps */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#78716C] dark:text-[#9CA3AF]">
                  المخرج الدقيق وآلية النطق
                </p>
                <p className="text-[#1C1B18] dark:text-[#F1EFEA] leading-relaxed font-medium">
                  {currentProfile.subMakhraj}
                </p>
                <p className="text-xs text-[#57534E] dark:text-[#A3A19C] leading-[1.8]">
                  {currentProfile.articulationSteps}
                </p>
              </div>

              {/* Sifat */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#78716C] dark:text-[#9CA3AF]">
                  صفات الحرف ({currentProfile.sifat.length})
                </p>
                <p className="text-[#1C1B18] dark:text-[#F1EFEA] leading-relaxed">
                  {currentProfile.sifat.join(' · ')}
                </p>
                <p className="text-xs text-[#57534E] dark:text-[#A3A19C]">
                  التفخيم والترقيق:{' '}
                  <strong className="text-[#1C1B18] dark:text-[#F1EFEA]">
                    {currentProfile.letter === 'ا'
                      ? 'تتبع ما قبلها تفخيمًا وترقيقًا'
                      : currentProfile.isHeavy
                        ? 'مفخّم دائمًا (حرف استعلاء)'
                        : 'الأصل فيه الترقيق'}
                  </strong>
                  {currentProfile.isQalqalah ? ' · من حروف القلقلة (قُطْبُ جَدٍ)' : ''}
                </p>
              </div>

              {/* Common mistake alert */}
              <div className="p-3.5 rounded-lg bg-[#FDF8EF] dark:bg-[#231D12] border border-[#EBD8B7] dark:border-[#4A3B22] space-y-1">
                <p className="text-xs font-semibold text-[#9A5B13] dark:text-[#F5B951]">
                  تنبيه صوتي (احذر هذا الخطأ الشائع)
                </p>
                <p className="text-xs text-[#5C4422] dark:text-[#E5D3B3] leading-[1.8]">
                  {currentProfile.commonMistake}
                </p>
              </div>

              {/* Jazariyyah Verse + Listen */}
              <div className="p-4 rounded-lg bg-[#FAFAF8] dark:bg-[#111418] border border-[#ECEAE4] dark:border-[#232933] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1D4273] dark:text-[#60A5FA]">
                    الشاهد من المقدمة الجزرية
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handlePlayVoice(
                        `verse-${currentProfile.letter}`,
                        currentProfile.jazariyyahVerse.replace(/\.\.\./g, '،'),
                        'verse'
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4273] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    {renderAudioIcon(`verse-${currentProfile.letter}`, 'w-3.5 h-3.5')}
                    <span>استمع</span>
                  </button>
                </div>
                <p className="font-amiri text-lg text-[#1C1B18] dark:text-[#F1EFEA] leading-loose">
                  «{currentProfile.jazariyyahVerse}»
                </p>
              </div>

              {/* Story Tip */}
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#0F5C4D] dark:text-[#34D399]">
                  نصيحة الشيخ للتطبيق
                </p>
                <p className="text-[#44403C] dark:text-[#C8C5BE] leading-[1.8]">
                  {currentProfile.storyTip}
                </p>
              </div>

              {/* Quran Example + Listen */}
              <div className="pt-3 border-t border-[#ECEAE4] dark:border-[#252B34] flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                    مثال قرآني · {currentProfile.exampleRef}
                  </p>
                  <p className="quran-text text-xl text-[#1C1B18] dark:text-[#F1EFEA]">
                    ﴿ {currentProfile.quranExample} ﴾
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handlePlayVoice(
                      `quran-${currentProfile.letter}`,
                      currentProfile.quranExample,
                      'quran'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#2A313C] hover:border-[#0F5C4D] text-xs font-medium text-[#1C1B18] dark:text-[#F1EFEA] shrink-0 cursor-pointer"
                >
                  {renderAudioIcon(`quran-${currentProfile.letter}`, 'w-3.5 h-3.5')}
                  <span>استمع</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Interactive Nun / Meem / Lam Sakinah Sandbox */}
      {activeTab === 'nun' && (
        <div className="space-y-6">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B]">
            {[
              { id: 'nun' as RuleLabMode, label: 'النون الساكنة والتنوين (نْ)' },
              { id: 'meem' as RuleLabMode, label: 'الميم الساكنة (مْ)' },
              { id: 'lam' as RuleLabMode, label: 'لام أل (القمرية والشمسية)' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  handleStopVoice();
                  setRuleMode(mode.id);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  ruleMode === mode.id
                    ? 'bg-white dark:bg-[#111418] text-[#0F5C4D] dark:text-[#34D399]'
                    : 'text-[#57534E] dark:text-[#A3A19C] hover:text-[#1C1B18] dark:hover:text-[#F5F3EE]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] p-6 sm:p-7 space-y-5">
              <div className="space-y-1">
                <h2 className="font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                  {ruleMode === 'nun'
                    ? 'اختر الحرف الواقع بعد النون الساكنة (نْ) أو التنوين'
                    : ruleMode === 'meem'
                      ? 'اختر الحرف الواقع بعد الميم الساكنة (مْ)'
                      : 'اختر الحرف الواقع بعد لام التعريف (الـ)'}
                </h2>
                <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                  اضغط على أي حرف من حروف الهجاء الثمانية والعشرين لترى الحكم التجويدي وتستمع للمثال القرآني بالتشكيل
                </p>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {ARABIC_TEST_LETTERS.map((letter) => {
                  const isSelected = nunTestLetter === letter;
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => {
                        handleStopVoice();
                        setNunTestLetter(letter);
                      }}
                      className={`h-12 rounded-lg font-amiri text-xl font-bold border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0F5C4D] text-white border-[#0F5C4D] dark:bg-[#10B981] dark:text-[#08241C] dark:border-[#10B981]'
                          : 'bg-[#FAFAF8] dark:bg-[#111418] text-[#1C1B18] dark:text-[#F1EFEA] border-[#E4E2DC] dark:border-[#2A313C] hover:border-[#0F5C4D]'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>

              {ruleMode === 'nun' && (
                <div className="pt-3 border-t border-[#ECEAE4] dark:border-[#252B34] grid grid-cols-2 gap-3 text-xs text-[#57534E] dark:text-[#A3A19C]">
                  <div>الإظهار الحلقي: ٦ حروف (ء هـ ع ح غ خ)</div>
                  <div>الإدغام: ٦ حروف (ي ر م ل و ن)</div>
                  <div>الإقلاب: حرف واحد (ب)</div>
                  <div>الإخفاء الحقيقي: ١٥ حرفًا باقيًا</div>
                </div>
              )}

              {ruleMode === 'meem' && (
                <div className="pt-3 border-t border-[#ECEAE4] dark:border-[#252B34] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#57534E] dark:text-[#A3A19C]">
                  <div>الإخفاء الشفوي: (ب)</div>
                  <div>إدغام المثلين: (م)</div>
                  <div>الإظهار الشفوي: ٢٦ حرفًا (حذرًا مع و، ف)</div>
                </div>
              )}

              {ruleMode === 'lam' && (
                <div className="pt-3 border-t border-[#ECEAE4] dark:border-[#252B34] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#57534E] dark:text-[#A3A19C]">
                  <div>القمرية (١٤): ابغِ حَجَّكَ وَخَفْ عَقِيمَهُ</div>
                  <div>الشمسية (١٤): طب ثم صل رحمًا...</div>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-[#ECEAE4] dark:border-[#252B34] pb-5">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#78716C] dark:text-[#9CA3AF]">
                    {nunResult.houseTitle}
                  </p>
                  <h3 className="font-amiri text-3xl font-bold text-[#0F5C4D] dark:text-[#34D399]">
                    {nunResult.ruleName}
                  </h3>
                </div>
                <div className="px-4 py-2 rounded-lg bg-[#F3F2EE] dark:bg-[#1D242E] font-amiri text-2xl font-bold text-[#1C1B18] dark:text-[#F5F3EE] shrink-0">
                  {ruleMode === 'nun' ? 'نْ' : ruleMode === 'meem' ? 'مْ' : 'الـ'} + {nunTestLetter}
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <p className="leading-[1.85] text-[#44403C] dark:text-[#C8C5BE]">
                  {nunResult.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="p-4 rounded-lg bg-[#FAFAF8] dark:bg-[#111418] border border-[#ECEAE4] dark:border-[#232933] space-y-1">
                    <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                      {ruleMode === 'lam' ? 'كيفية النطق' : 'حكم الغنّة'}
                    </p>
                    <p className="font-medium text-[#1C1B18] dark:text-[#F1EFEA]">{nunResult.ghunnah}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-[#FAFAF8] dark:bg-[#111418] border border-[#ECEAE4] dark:border-[#232933] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">مثال قرآني</p>
                      <button
                        type="button"
                        onClick={() =>
                          handlePlayVoice(
                            `rule-${ruleMode}-${nunTestLetter}`,
                            nunResult.example,
                            'quran'
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5C4D] dark:text-[#34D399] hover:underline cursor-pointer"
                      >
                        {renderAudioIcon(`rule-${ruleMode}-${nunTestLetter}`, 'w-3.5 h-3.5')}
                        <span>استمع</span>
                      </button>
                    </div>
                    <p className="quran-text text-xl font-bold text-[#1C1B18] dark:text-[#F1EFEA]">
                      ﴿ {nunResult.example} ﴾
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#FAFAF8] dark:bg-[#111418] border border-[#ECEAE4] dark:border-[#232933] space-y-1.5">
                  <p className="text-xs font-semibold text-[#0F5C4D] dark:text-[#34D399]">
                    الشاهد من تحفة الأطفال
                  </p>
                  <p className="font-amiri text-lg text-[#1C1B18] dark:text-[#F1EFEA] leading-loose">
                    «{nunResult.tuhfahVerse}»
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Interactive Madd Rhythm & Harakat Trainer */}
      {activeTab === 'madd' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Madd selector list */}
          <div className="lg:col-span-5 space-y-2.5">
            {MADD_TYPES.map((madd) => {
              const isSelected = madd.id === selectedMaddId;
              return (
                <button
                  key={madd.id}
                  type="button"
                  onClick={() => handleSelectMadd(madd.id)}
                  className={`w-full text-right p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-[#161B22] border-[#0F5C4D] dark:border-[#34D399]'
                      : 'bg-[#FAFAF8] dark:bg-[#111418] border-[#E4E2DC] dark:border-[#262D37] hover:bg-white dark:hover:bg-[#161B22]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">{madd.category}</p>
                      <h3 className="font-amiri text-xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                        {madd.name}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-[#0F5C4D] dark:text-[#34D399] tabular-nums shrink-0">
                      {madd.beats.join(' / ')} حركات
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Madd Timing Stage */}
          <div className="lg:col-span-7 rounded-xl border border-[#E4E2DC] dark:border-[#262D37] bg-white dark:bg-[#161B22] p-6 sm:p-8 space-y-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECEAE4] dark:border-[#252B34] pb-5">
              <div className="space-y-1">
                <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">{currentMadd.category}</p>
                <h3 className="font-amiri text-3xl font-bold text-[#1C1B18] dark:text-[#F5F3EE]">
                  {currentMadd.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E2DC] dark:border-[#2A313C] text-xs font-medium text-[#44403C] dark:text-[#D6D3CD] cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{soundEnabled ? 'نغمة العدّ مفعّلة' : 'نغمة العدّ صامتة'}</span>
              </button>
            </div>

            {/* Quranic Example Banner + Voice Button */}
            <div className="p-6 rounded-xl bg-[#FAFAF8] dark:bg-[#111418] border border-[#ECEAE4] dark:border-[#232933] text-center space-y-3">
              <p className="quran-text text-3xl sm:text-4xl text-[#1C1B18] dark:text-[#F5F3EE]">
                ﴿ {currentMadd.example} ﴾
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <p className="text-xs text-[#78716C] dark:text-[#9CA3AF]">
                  {currentMadd.surah} · موضع المد: {currentMadd.highlight}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handlePlayVoice(`madd-${currentMadd.id}`, currentMadd.example, 'quran')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#161B22] border border-[#E4E2DC] dark:border-[#2A313C] hover:border-[#0F5C4D] text-xs font-medium text-[#0F5C4D] dark:text-[#34D399] cursor-pointer"
                >
                  {renderAudioIcon(`madd-${currentMadd.id}`, 'w-3.5 h-3.5')}
                  <span>استمع للمثال القرآني</span>
                </button>
              </div>
            </div>

            {/* Harakat Visual Beat Meter */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#57534E] dark:text-[#A3A19C]">
                  ميزان الحركات ({selectedBeats} حركات):
                </span>
                {currentMadd.beats.length > 1 && (
                  <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#1B212B]">
                    {currentMadd.beats.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => {
                          stopMaddTrainer();
                          setSelectedBeats(b);
                        }}
                        className={`px-3 py-1 text-xs font-medium rounded-md tabular-nums cursor-pointer ${
                          selectedBeats === b
                            ? 'bg-white dark:bg-[#111418] text-[#0F5C4D] dark:text-[#34D399]'
                            : 'text-[#57534E] dark:text-[#A3A19C]'
                        }`}
                      >
                        {b} حركات
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-6 gap-2.5">
                {Array.from({ length: 6 }).map((_, idx) => {
                  const beatNum = idx + 1;
                  const isAvailable = beatNum <= selectedBeats;
                  const isActive = isPlaying && currentBeat >= beatNum;
                  return (
                    <div
                      key={beatNum}
                      className={`h-14 rounded-lg border flex flex-col items-center justify-center transition-all duration-150 ${
                        !isAvailable
                          ? 'opacity-25 border-dashed border-[#D6D3CD] dark:border-[#323A47]'
                          : isActive
                            ? 'bg-[#0F5C4D] text-white border-[#0F5C4D] dark:bg-[#10B981] dark:text-[#08241C] dark:border-[#10B981] scale-[1.03]'
                            : 'bg-[#FAFAF8] dark:bg-[#111418] border-[#E4E2DC] dark:border-[#2A313C] text-[#57534E] dark:text-[#A3A19C]'
                      }`}
                    >
                      <span className="font-amiri text-xl font-bold tabular-nums">{beatNum}</span>
                      <span className="text-[10px]">حركة</span>
                    </div>
                  );
                })}
              </div>

              {/* Tempo slider with explicit label & value */}
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-[#A3A19C]">
                  <label htmlFor="madd-tempo">سرعة التلاوة (مرتبة القراءة)</label>
                  <span className="tabular-nums font-medium text-[#1C1B18] dark:text-[#F1EFEA]">
                    {tempoMs >= 600 ? 'تحقيق بطيء' : tempoMs <= 420 ? 'حدر سريع' : 'تدوير متوسط'} ({tempoMs} مللي ثانية)
                  </span>
                </div>
                <input
                  id="madd-tempo"
                  type="range"
                  min={350}
                  max={720}
                  step={10}
                  value={tempoMs}
                  onChange={(e) => setTempoMs(Number(e.target.value))}
                  className="w-full accent-[#0F5C4D] dark:accent-[#34D399] cursor-pointer"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {!isPlaying ? (
                  <button
                    type="button"
                    onClick={startMaddTrainer}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5C4D] hover:bg-[#0B473B] dark:bg-[#10B981] dark:text-[#08241C] rounded-lg transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    <span>ابدأ عدّ الحركات</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopMaddTrainer}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors cursor-pointer"
                  >
                    <Square className="w-4 h-4" />
                    <span>إيقاف العدّ</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={stopMaddTrainer}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#44403C] dark:text-[#D6D3CD] border border-[#E4E2DC] dark:border-[#2A313C] hover:bg-[#F3F2EE] dark:hover:bg-[#1B212B] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>إعادة</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#ECEAE4] dark:border-[#252B34] space-y-2 text-sm">
              <p className="text-[#44403C] dark:text-[#C8C5BE]">{currentMadd.condition}</p>
              <p className="font-amiri text-lg text-[#0F5C4D] dark:text-[#34D399]">
                «{currentMadd.verse}»
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
