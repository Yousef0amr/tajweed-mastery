import { BookId } from '../types';

export interface ChapterAudioTrack {
  label: string;
  url: string;
}

export interface MatnReciter {
  id: string;
  bookId: BookId;
  name: string;
  title: string;
  styleNote: string;
  durationLabel: string;
  fullUrl: string;
  chapterTracks?: Record<string, ChapterAudioTrack[]>;
}

const ARCHIVE_BASE = 'https://archive.org/download';

export const MATN_RECITERS: MatnReciter[] = [
  // ======================== قُرّاء تحفة الأطفال ========================
  {
    id: 'tuhfah-ayman-suwayd',
    bookId: 'tuhfah',
    name: 'الشيخ د. أيمن رشدي سويد',
    title: 'تحفة الأطفال كاملةً',
    styleNote: 'قراءة تعليمية متقنة للمخارج والصفات (المتن كاملًا)',
    durationLabel: '١٥:٠٣',
    fullUrl: `${ARCHIVE_BASE}/20240514_20240514_1424/${encodeURIComponent(
      '001  تحفة الأطفال بصوت الشيخ أيمن سويد.mp3'
    )}`,
  },
  {
    id: 'tuhfah-saad-ghamdi',
    bookId: 'tuhfah',
    name: 'الشيخ سعد بن سعيد الغامدي',
    title: 'تحفة الأطفال كاملةً',
    styleNote: 'أداء عذب منغّم يساعد على الحفظ والمراجعة (المتن كاملًا)',
    durationLabel: '٠٨:٤٦',
    fullUrl: `${ARCHIVE_BASE}/Tuhfat_Alatfal_SaadAlghamdi/${encodeURIComponent(
      'متن تحفة الأطفال.mp3'
    )}`,
  },
  {
    id: 'tuhfah-abu-khabab',
    bookId: 'tuhfah',
    name: 'الشيخ أبو خباب الدرعمي',
    title: 'تحفة الأطفال (مقسّمة على الأبواب)',
    styleNote: 'متوفّر بابًا ببابٍ للاستماع المباشر لكل حكاية أو المتن كاملًا',
    durationLabel: '١١:٢٣',
    fullUrl: `${ARCHIVE_BASE}/To7fah/Full.mp3`,
    chapterTracks: {
      'tuhfah-01': [{ label: 'المقدمة', url: `${ARCHIVE_BASE}/To7fah/001.mp3` }],
      'tuhfah-02': [
        { label: 'أحكام النون الساكنة والتنوين', url: `${ARCHIVE_BASE}/To7fah/002.mp3` },
      ],
      'tuhfah-03': [
        { label: 'أحكام النون والميم المشددتين', url: `${ARCHIVE_BASE}/To7fah/003.mp3` },
      ],
      'tuhfah-04': [{ label: 'أحكام الميم الساكنة', url: `${ARCHIVE_BASE}/To7fah/004.mp3` }],
      'tuhfah-05': [
        { label: 'حكم لام أل ولام الفعل', url: `${ARCHIVE_BASE}/To7fah/005.mp3` },
      ],
      'tuhfah-06': [
        { label: 'المثلين والمتقاربين والمتجانسين', url: `${ARCHIVE_BASE}/To7fah/006.mp3` },
      ],
      'tuhfah-07': [{ label: 'أقسام المد', url: `${ARCHIVE_BASE}/To7fah/007.mp3` }],
      'tuhfah-08': [{ label: 'أحكام المد', url: `${ARCHIVE_BASE}/To7fah/008.mp3` }],
      'tuhfah-09': [
        { label: 'أقسام المد اللازم', url: `${ARCHIVE_BASE}/To7fah/009.mp3` },
        { label: 'الخاتمة', url: `${ARCHIVE_BASE}/To7fah/010.mp3` },
      ],
    },
  },

  // ======================== قُرّاء المقدمة الجزرية ========================
  {
    id: 'jazariyyah-saad-ghamdi',
    bookId: 'jazariyyah',
    name: 'الشيخ سعد بن سعيد الغامدي',
    title: 'المقدمة الجزرية (مقسّمة على الأبواب)',
    styleNote: 'متوفّر بابًا ببابٍ للاستماع المباشر لكل حكاية أو المتن كاملًا',
    durationLabel: '١٦:٣١',
    fullUrl: `${ARCHIVE_BASE}/20240518_20240518/${encodeURIComponent(
      '001  1  متن الجزرية بصوت الشيخ سعد الغامدي.mp3'
    )}`,
    chapterTracks: {
      'jazariyyah-01': [
        { label: 'المقدمة', url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/001_uP_bY_mUSLEm.mp3` },
      ],
      'jazariyyah-02': [
        {
          label: 'باب مخارج الحروف',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/002_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-03': [
        {
          label: 'باب صفات الحروف',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/003_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-04': [
        {
          label: 'باب التجويد',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/004_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-05': [
        {
          label: 'باب التفخيم والترقيق والتنبيهات',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/005_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-06': [
        {
          label: 'باب الراءات واللامات وأحكام متفرقة',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/006_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-07': [
        {
          label: 'باب الضاد والظاء',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/007_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-08': [
        {
          label: 'النون والميم المشددتين والميم الساكنة',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/008_uP_bY_mUSLEm.mp3`,
        },
        {
          label: 'أحكام التنوين والنون الساكنة',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/009_uP_bY_mUSLEm.mp3`,
        },
        {
          label: 'باب المد',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/010_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-09': [
        {
          label: 'باب معرفة الوقف والابتداء',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/011_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-10': [
        {
          label: 'باب المقطوع والموصول',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/012_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-11': [
        {
          label: 'باب التاءات',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/013_uP_bY_mUSLEm.mp3`,
        },
      ],
      'jazariyyah-12': [
        {
          label: 'باب همز الوصل',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/014_uP_bY_mUSLEm.mp3`,
        },
        {
          label: 'باب الوقف على أواخر الكلم',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/015_uP_bY_mUSLEm.mp3`,
        },
        {
          label: 'الخاتمة',
          url: `${ARCHIVE_BASE}/Matn_Jazaria_uP_bY_mUSLEm/020_uP_bY_mUSLEm.mp3`,
        },
      ],
    },
  },
  {
    id: 'jazariyyah-ayman-suwayd',
    bookId: 'jazariyyah',
    name: 'الشيخ د. أيمن رشدي سويد',
    title: 'المقدمة الجزرية كاملةً',
    styleNote: 'قراءة علمية محققة للمخارج والصفات (المتن كاملًا)',
    durationLabel: '١٦:٣٦',
    fullUrl: `${ARCHIVE_BASE}/golden_hawk99_MGazrea/${encodeURIComponent(
      'متن الجزرية أيمن رشدي سويد.mp3'
    )}`,
  },
  {
    id: 'jazariyyah-abdulbasit-hashim',
    bookId: 'jazariyyah',
    name: 'الشيخ د. عبد الباسط هاشم',
    title: 'المقدمة الجزرية كاملةً',
    styleNote: 'أداء مصري متقن وهادئ (المتن كاملًا)',
    durationLabel: '١٨:٤٦',
    fullUrl: `${ARCHIVE_BASE}/rnaser023_gmail_201905/${encodeURIComponent('الجزرية.MP3')}`,
  },
];

export function getRecitersForBook(bookId: BookId): MatnReciter[] {
  return MATN_RECITERS.filter((r) => r.bookId === bookId);
}
