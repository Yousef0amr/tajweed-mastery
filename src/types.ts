export type BookId = 'tuhfah' | 'jazariyyah' | 'tatimmat';

export type ActiveSection = 'home' | 'tuhfah' | 'jazariyyah' | 'tatimmat' | 'lab' | 'quiz' | 'index';

export interface VersePair {
  number: number;
  sadr: string;
  ajuz: string;
  note: string;
}

export interface QuranExample {
  ayah: string;
  highlight: string;
  surah: string;
  ruleLabel: string;
  explanation: string;
}

export interface GlossaryTerm {
  term: string;
  meaning: string;
}

export interface KeyTakeaway {
  title: string;
  detail: string;
}

export interface ChapterRule {
  title: string;
  rule: string;
  example?: string;
}

export interface StoryChapter {
  id: string;
  bookId: BookId;
  order: number;
  chapterLabel: string;
  title: string;
  storyTitle: string;
  verseRange: string;
  readTime: string;
  summary: string;
  storyNarrative: string[];
  verses: VersePair[];
  keyRules?: ChapterRule[];
  takeaways: KeyTakeaway[];
  examples: QuranExample[];
  glossary: GlossaryTerm[];
  mnemonic?: {
    phrase: string;
    meaning: string;
  };
}

export interface BookMeta {
  id: BookId;
  title: string;
  shortTitle: string;
  subtitle: string;
  author: string;
  era: string;
  verseCount: number;
  chapterCount: number;
  coverImage: string;
  accentName: 'emerald' | 'lapis' | 'brass';
  introStory: string;
}

export type MakhrajRegionId = 'jawf' | 'halq' | 'lisan' | 'shafatan' | 'khayshum';

export interface VocalizedForm {
  label: string;
  text: string;
  speakText?: string;
}

export interface LetterProfile {
  letter: string;
  displayLetter: string;
  name: string;
  makhrajNumber: number;
  laqab: string;
  regionId: MakhrajRegionId;
  regionName: string;
  subMakhraj: string;
  articulationSteps: string;
  commonMistake: string;
  vocalizedForms: VocalizedForm[];
  fullSpeakText: string;
  sifat: string[];
  isHeavy: boolean;
  isQalqalah: boolean;
  jazariyyahVerse: string;
  storyTip: string;
  quranExample: string;
  exampleRef: string;
  mapPoint: {
    x: number;
    y: number;
    label: string;
  };
}

export interface QuizQuestion {
  id: string;
  bookId: BookId;
  topic: string;
  question: string;
  verseHint?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
