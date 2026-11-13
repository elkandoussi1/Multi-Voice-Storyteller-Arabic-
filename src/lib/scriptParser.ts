import {
  CAST_COLORS,
  NARRATOR_KEY,
  NARRATOR_NAME,
  ROLES,
} from '../constants';
import type {
  CastMember,
  ParsedStory,
  SpeakerInfo,
  StorySegment,
  VoiceRole,
} from '../types';

const NARRATOR_ALIASES = new Set([
  'راوي',
  'راوية',
  'حكواتي',
  'حكواتية',
  'سارد',
  'ساردة',
  'مؤلف',
  'مؤلفة',
  'narrator',
  'author',
  'storyteller',
]);

const FEMALE_NAMES = new Set([
  'سلمى',
  'سارة',
  'ساره',
  'ليلى',
  'ليلي',
  'فاطمة',
  'فاطمه',
  'مريم',
  'مريم',
  'خديجة',
  'خديجه',
  'عائشة',
  'عايشه',
  'زينب',
  'رقية',
  'رقيه',
  'صفية',
  'صفيه',
  'هند',
  'نور',
  'نورة',
  'نوره',
  'ريم',
  'رنا',
  'رهف',
  'لمى',
  'لمي',
  'لينا',
  'مايا',
  'ياسمين',
  'ياسمينة',
  'شهد',
  'جنى',
  'تالا',
  'دانة',
  'دانه',
  'غادة',
  'غاده',
  'سعاد',
  'نادية',
  'ناديه',
  'منى',
  'مني',
  'هالة',
  'هاله',
  'دلال',
  'عبير',
  'وفاء',
  'سناء',
  'بشرى',
  'نجوى',
  'سلوى',
  'ليان',
  'جواهر',
  'لطيفة',
  'لطيفه',
  'موزة',
  'موزه',
  'شما',
  'عفراء',
  'أسماء',
  'اسماء',
  'بسمة',
  'بسمه',
  'حنان',
  'رشا',
  'ريما',
  'شيماء',
  'شيماء',
  'صفاء',
  'ضحى',
  'علياء',
  'فدوى',
  'لمياء',
  'مروة',
  'مروه',
  'منال',
  'نسرين',
  'نوال',
  'هيام',
  'يسرى',
  'يسري',
  'أمل',
  'امل',
  'إيمان',
  'ايمان',
  'جميلة',
  'جميله',
  'سميرة',
  'سميره',
  'هدى',
  'هدي',
  'عهود',
  'نوف',
  'لولوة',
  'لولوه',
  'شروق',
  'إسراء',
  'اسراء',
  'دعاء',
  'رجاء',
  'هناء',
  'هيا',
  'لمار',
  'لجين',
  'جود',
  'جودي',
  'روان',
  'ريتاج',
  'سجى',
  'سجود',
  'شذى',
  'صبا',
  'عبير',
  'غزل',
  'فرح',
  'قمر',
  'كنزي',
  'لجين',
  'ميار',
  'نجود',
  'نورهان',
  'هاجر',
  'وجدان',
  'ياسمين',
]);

const MALE_NAMES = new Set([
  'أحمد',
  'احمد',
  'محمد',
  'محمود',
  'مصطفى',
  'مصطفي',
  'علي',
  'على',
  'حسن',
  'حسين',
  'خالد',
  'سعيد',
  'سامي',
  'عمر',
  'عمرو',
  'يوسف',
  'يوسف',
  'إبراهيم',
  'ابراهيم',
  'موسى',
  'موسي',
  'عيسى',
  'عيسي',
  'يحيى',
  'يحيي',
  'زكريا',
  'سليمان',
  'داود',
  'داوود',
  'آدم',
  'ادم',
  'نوح',
  'إسماعيل',
  'اسماعيل',
  'إسحاق',
  'اسحاق',
  'يعقوب',
  'هارون',
  'صالح',
  'هود',
  'شعيب',
  'يونس',
  'أيوب',
  'ايوب',
  'طه',
  'ياسين',
  'عبدالله',
  'عبد الله',
  'عبدالرحمن',
  'عبد الرحمن',
  'عبدالعزيز',
  'عبد العزيز',
  'عبدالكريم',
  'عبد الكريم',
  'كريم',
  'كريم',
  'طارق',
  'ماجد',
  'مازن',
  'فهد',
  'سعود',
  'فيصل',
  'سلطان',
  'بندر',
  'تركي',
  'ناصر',
  'نواف',
  'راشد',
  'سيف',
  'رامي',
  'سامر',
  'نادر',
  'نبيل',
  'وليد',
  'وليد',
  'هشام',
  'هيثم',
  'أسامة',
  'اسامه',
  'أنس',
  'انس',
  'باسل',
  'بشار',
  'جمال',
  'جميل',
  'حاتم',
  'حمد',
  'حمدان',
  'حيدر',
  'رائد',
  'رعد',
  'زياد',
  'سالم',
  'سلمان',
  'شادي',
  'شريف',
  'صابر',
  'صفوان',
  'عادل',
  'عامر',
  'عباس',
  'عصام',
  'عقيل',
  'علاء',
  'غسان',
  'فادي',
  'فارس',
  'فراس',
  'قاسم',
  'قصي',
  'كمال',
  'لؤي',
  'مأمون',
  'ماجد',
  'مالك',
  'مجدي',
  'محسن',
  'مراد',
  'مروان',
  'مشعل',
  'مصعب',
  'معاذ',
  'منصور',
  'مهدي',
  'مهند',
  'نايف',
  'نزار',
  'نعمان',
  'هاني',
  'وسام',
  'وسيم',
  'وضاح',
  'ياسر',
  'يزن',
  'يعقوب',
  'أمين',
  'امين',
  'أمير',
  'امير',
  'أنور',
  'انور',
  'إياد',
  'اياد',
  'أيمن',
  'ايمن',
  'بلال',
  'تمام',
  'ثامر',
  'جابر',
  'جرير',
  'حازم',
  'حسام',
  'حكيم',
  'حمزة',
  'حمزه',
  'خليل',
  'دانيال',
  'رضا',
  'رمزي',
  'رياض',
  'زاهر',
  'زكي',
  'سعد',
  'سعيد',
  'سفيان',
  'سلام',
  'سليم',
  'سليمان',
  'شاكر',
  'شامل',
  'صبري',
  'طلال',
  'طلحة',
  'طلحه',
  'عاطف',
  'عبدالمجيد',
  'عثمان',
  'عزيز',
  'عطية',
  'علي',
  'عماد',
  'غانم',
  'فتحي',
  'فؤاد',
  'فوزي',
  'قيس',
  'كاظم',
  'لبيد',
  'مأمون',
  'مبارك',
  'متعب',
  'مجد',
  'محفوظ',
  'مختار',
  'مصطفى',
  'معاوية',
  'معتز',
  'ممدوح',
  'منذر',
  'مهند',
  'موسى',
  'نبيل',
  'ناجي',
  'نادر',
  'ناصيف',
  'نجيب',
  'نسيم',
  'نصر',
  'نضال',
  'نورالدين',
  'نور الدين',
  'هاشم',
  'هلال',
  'همام',
  'وائل',
  'واصف',
  'وجدي',
  'وليد',
  'ياسين',
  'يحيى',
  'يعمر',
  'يوسف',
]);

const MALE_EXCEPTIONS = new Set([
  'حمزة',
  'حمزه',
  'أسامة',
  'اسامه',
  'طلحة',
  'طلحه',
  'معاوية',
  'يحيى',
  'يحيي',
  'موسى',
  'موسي',
  'عيسى',
  'عيسي',
  'مصطفى',
  'مصطفي',
  'مرتضى',
  'مرتضي',
  'رضا',
]);

const FEMALE_MARKERS =
  /(?:^|\s)(?:أم|ام|أخت|اخت|زوجة|زوجه|ملكة|ملكه|أميرة|اميره|فتاة|فتاه|بنت|سيدة|سيده|امرأة|امراه|جدة|جده|جدتي|جدّتي|عجوز|طفلة|طفله|صبية|صبيه|شابة|شابه|دكتورة|دكتوره|معلمة|معلمه|طبيبة|طبيبه)(?:\s|$)/u;

const MALE_MARKERS =
  /(?:^|\s)(?:أب|اب|أخ|اخ|زوج|ملك|أمير|امير|فتى|رجل|سيد|جد|جدّي|جدي|شيخ|عجوز|طفل|صبي|شاب|دكتور|معلم|طبيب|حطاب|حطّاب|نجار|صياد|تاجر|فلاح)(?:\s|$)/u;

const SPEECH_VERBS =
  'قال|قالت|يقول|تقول|يروي|تروي|صاح|صاحت|همس|همست|ردّ|رد|ردت|أجاب|اجاب|أجابت|اجابت|سأل|سال|سألت|سالت|هتف|هتفت|تمتم|تمتمت|صرخ|صرخت|ناد|نادت|أضاف|اضاف|أضافت|اضافت|تابع|تابعت|علّق|علق|علّقت|علقت|ابتسم|ابتسمت|ضحك|ضحكت|بكى|بكت';

const SPEECH_VERB_PATTERN = `[وف]?(?:${SPEECH_VERBS})(?:ها|ه|هم|هما|ني|ك|كم)?`;
const LEADING_SPEECH_VERB_RE = new RegExp(
  `^${SPEECH_VERB_PATTERN}\\s+`,
  'u',
);
const TRAILING_SPEECH_VERB_RE = new RegExp(
  `^${SPEECH_VERB_PATTERN}$`,
  'u',
);

const EXPLICIT_SPEAKER_RE =
  /^\s*(?:[-–—*•]\s*)?([^:：\n]{1,42})\s*[:：]\s*(.+)$/u;

const QUOTE_RE = /[«“"„]([^«»“”"„\n]{1,2000})[»”"]/gu;

const DASH_DIALOGUE_RE = /^\s*[-–—]\s+(.+)$/u;

const ARABIC_DIACRITICS_RE =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/gu;

export function stripArabicDiacritics(value: string): string {
  return value
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/\u0640/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSpeakerKey(value: string): string {
  const base = stripArabicDiacritics(value)
    .toLowerCase()
    .replace(/[«»"“”'‘’]/g, '')
    .replace(/^[-–—*•\s]+/u, '')
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

  const withoutAl = base.replace(/^ال(?=.{2,})/u, '');
  return withoutAl || base;
}

function isNarratorLabel(value: string): boolean {
  const key = normalizeSpeakerKey(value);
  return NARRATOR_ALIASES.has(key) || key === normalizeSpeakerKey(NARRATOR_NAME);
}

function hasLetter(value: string): boolean {
  return /\p{L}/u.test(value);
}

function cleanSpeakerLabel(raw: string): string {
  let value = raw
    .replace(/^[-–—*•\s]+/u, '')
    .replace(/[«»"“”'‘’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  value = value.replace(LEADING_SPEECH_VERB_RE, '');

  value = value.replace(
    /^(?:الراوي|الراوية|الحكواتي|السارد|المؤلف)\s+(?:يقول|تقول|قال|قالت)\s*$/u,
    '$1',
  );

  return value.replace(/\s+/g, ' ').trim();
}

function stripOuterQuotes(value: string): string {
  return value
    .trim()
    .replace(/^[«“"„'‘]+/u, '')
    .replace(/[»”"“'’]+$/u, '')
    .trim();
}

function normalizeStoryText(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function normalizeNameForMatching(value: string): string {
  return normalizeSpeakerKey(value).replace(
    /^(?:أم|ام|أبو|ابو|ال|bin|bint)\s+/u,
    '',
  );
}

function firstToken(value: string): string {
  return normalizeNameForMatching(value).split(/\s+/)[0] ?? '';
}

export function guessGender(value: string): 'female' | 'male' | 'unknown' {
  const normalized = normalizeNameForMatching(value);
  const first = firstToken(value);

  if (FEMALE_NAMES.has(normalized) || FEMALE_NAMES.has(first)) return 'female';
  if (MALE_NAMES.has(normalized) || MALE_NAMES.has(first)) return 'male';

  if (FEMALE_MARKERS.test(value) || FEMALE_MARKERS.test(normalized)) {
    return 'female';
  }
  if (MALE_MARKERS.test(value) || MALE_MARKERS.test(normalized)) {
    return 'male';
  }

  if (/(?:ة|اء|ى)$/u.test(first) && !MALE_EXCEPTIONS.has(first)) {
    return 'female';
  }

  return 'unknown';
}

function guessAge(value: string): 'child' | 'elder' | 'adult' {
  const normalized = normalizeNameForMatching(value);
  if (
    /(?:طفل|طفلة|طفله|ولد|بنت|صبي|صبية|صبيه|رضيع|صغير|صغيرة|صغيره|يافع|يافعة|يافعه)/u.test(
      normalized,
    )
  ) {
    return 'child';
  }
  if (
    /(?:جد|جدة|جده|جدتي|جدّي|عجوز|شيخ|حكيم|حكواتي|مسن|مسنة|مسنه|كبير|كبيرة|كبيرة السن)/u.test(
      normalized,
    )
  ) {
    return 'elder';
  }
  return 'adult';
}

export function guessRoleForSpeaker(
  name: string,
  index: number,
  narratorRole: VoiceRole,
  usedRoles: Set<VoiceRole> = new Set(),
): VoiceRole {
  const gender = guessGender(name);
  const age = guessAge(name);

  let candidates: VoiceRole[];

  if (age === 'child') {
    candidates =
      gender === 'female'
        ? ['childGirl', 'childBoy', 'youngWoman']
        : ['childBoy', 'childGirl', 'youngMan'];
  } else if (age === 'elder') {
    candidates =
      gender === 'female'
        ? ['elderlyWoman', 'youngWoman', 'elderlyMan']
        : ['elderlyMan', 'youngMan', 'elderlyWoman'];
  } else if (gender === 'female') {
    candidates = ['youngWoman', 'elderlyWoman', 'childGirl', 'youngMan'];
  } else if (gender === 'male') {
    candidates = ['youngMan', 'deepMale', 'elderlyMan', 'childBoy'];
  } else {
    const alternating: VoiceRole[] =
      index % 2 === 0
        ? ['youngMan', 'youngWoman', 'elderlyMan', 'elderlyWoman']
        : ['youngWoman', 'youngMan', 'elderlyWoman', 'elderlyMan'];
    candidates = alternating;
  }

  const fresh = candidates.find(
    (role) => role !== narratorRole && !usedRoles.has(role),
  );
  if (fresh) return fresh;

  const notNarrator = candidates.find((role) => role !== narratorRole);
  if (notNarrator) return notNarrator;

  return candidates[0] ?? 'youngMan';
}

const NAME_STOP_WORDS = new Set([
  'ثم',
  'بعد',
  'وفي',
  'وكان',
  'كان',
  'كانت',
  'هو',
  'هي',
  'لقد',
  'قد',
  'الذي',
  'التي',
  'في',
  'من',
  'على',
  'إلى',
  'الى',
  'عن',
  'أن',
  'ان',
  'إن',
  'لا',
  'ما',
  'هذا',
  'هذه',
  'ذلك',
  'تلك',
  'كل',
  'بين',
  'عند',
  'حتى',
  'لكن',
  'لكنّ',
  'له',
  'لها',
  'بصوت',
  'بصوتٍ',
  'أيضا',
  'ايضا',
  'قال',
  'قالت',
  'يقول',
  'تقول',
  'صاح',
  'صاحت',
  'همس',
  'همست',
  'رد',
  'ردت',
  'أجاب',
  'اجاب',
  'أجابت',
  'اجابت',
  'سأل',
  'سال',
  'سألت',
  'سالت',
  'ناد',
  'نادت',
  'وقال',
  'وقالت',
  'فقال',
  'فقالت',
]);

function cleanCandidateName(raw: string): string | null {
  let name = stripArabicDiacritics(raw)
    .replace(/[«»"“”'‘’]/g, '')
    .replace(/[\s:：،,.;؛!?؟…-]+$/u, '')
    .replace(/\s+/g, ' ')
    .trim();

  const words = name.split(/\s+/u).filter(Boolean);
  while (words.length && NAME_STOP_WORDS.has(words[0])) words.shift();
  while (words.length && NAME_STOP_WORDS.has(words[words.length - 1])) {
    words.pop();
  }

  name = words.join(' ').trim();
  if (!name || name.length < 2 || !hasLetter(name) || words.length > 4) {
    return null;
  }

  return name;
}

/**
 * Finds the last character name mentioned in a sentence. Used for quotes
 * such as «...» where the speaker is described just before the quote:
 * "نظرت سارة إلى النافذة وقالت: «من هناك؟»".
 */
function lastKnownSpeakerName(text: string): string | null {
  const tokens = stripArabicDiacritics(text)
    .replace(/[«»"“”'‘’،,.;؛!?؟:：()[\]{}<>]/g, ' ')
    .split(/\s+/u)
    .filter(Boolean);

  for (let index = tokens.length - 1; index >= 0; index -= 1) {
    const token = tokens[index];
    const variants = [token, token.replace(/^[وف]/u, '')];

    for (const variant of variants) {
      const normalized = normalizeNameForMatching(variant);
      if (!normalized) continue;
      if (
        FEMALE_NAMES.has(normalized) ||
        MALE_NAMES.has(normalized) ||
        NARRATOR_ALIASES.has(normalized)
      ) {
        return variant;
      }
    }
  }

  return null;
}

function inferSpeakerFromContext(text: string): string | null {
  const cleaned = stripArabicDiacritics(text)
    .replace(/[«»"“”'‘’]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(-200);

  if (!cleaned) return null;

  const tail = cleaned.replace(/[\s:：،,.;؛!?؟…-]+$/u, '');
  if (!tail) return null;

  // "قالت سارة" / "فأجابتها نجمة صغيرة" right before the quote.
  const directRe = new RegExp(
    `(?:^|\\s)${SPEECH_VERB_PATTERN}\\s+([\\p{L}\\p{M}][\\p{L}\\p{M}\\s]{1,40})$`,
    'u',
  );
  const direct = tail.match(directRe);
  if (direct) {
    const candidate = cleanCandidateName(direct[1]);
    if (candidate) return candidate;
  }

  // "نظرت سارة إلى النافذة وقالت:" — the name precedes the verb.
  const beforeVerbRe = new RegExp(
    `([\\p{L}\\p{M}][\\p{L}\\p{M}\\s]{0,48})\\s+${SPEECH_VERB_PATTERN}$`,
    'u',
  );
  const beforeVerb = tail.match(beforeVerbRe);
  if (beforeVerb) {
    const known = lastKnownSpeakerName(beforeVerb[1]);
    if (known) return known;
  }

  // Last resort: a name mentioned earlier in the lead-in or narration.
  return lastKnownSpeakerName(cleaned);
}

function isValidSpeakerLabel(label: string, rest: string): boolean {
  if (!label || !hasLetter(label) || label.length > 36) return false;
  if (/https?:|www\.|@/iu.test(label)) return false;
  if (/^\/\//u.test(rest)) return false;

  const words = label.split(/\s+/u).filter(Boolean);
  if (words.length === 0 || words.length > 4) return false;

  const lastWord = stripArabicDiacritics(words[words.length - 1]);
  if (TRAILING_SPEECH_VERB_RE.test(lastWord)) return false;

  return true;
}

interface SpeakerAccumulator {
  key: string;
  name: string;
  kind: 'narration' | 'dialogue';
  count: number;
  sample: string;
}

export function parseStory(rawText: string): ParsedStory {
  const text = normalizeStoryText(rawText);
  const segments: StorySegment[] = [];
  const speakers = new Map<string, SpeakerAccumulator>();
  let anonymousIndex = 0;
  let lastNarration = '';
  let segmentCounter = 0;

  const addSpeaker = (
    key: string,
    name: string,
    kind: 'narration' | 'dialogue',
    sample: string,
  ) => {
    const existing = speakers.get(key);
    if (existing) {
      existing.count += 1;
      if (kind === 'dialogue' && existing.sample.length < 80) {
        existing.sample = sample.slice(0, 80);
      }
      return;
    }
    speakers.set(key, {
      key,
      name,
      kind,
      count: 1,
      sample: sample.slice(0, 80),
    });
  };

  const pushSegment = (
    rawSegmentText: string,
    kind: 'narration' | 'dialogue',
    speakerKey: string,
    speakerName: string,
  ) => {
    const segmentText = stripOuterQuotes(rawSegmentText)
      .replace(/\s+/g, ' ')
      .trim();
    if (!segmentText) return;

    const segment: StorySegment = {
      id: `seg-${segmentCounter++}`,
      text: segmentText,
      kind,
      speakerKey,
      speakerName,
      role: speakerKey === NARRATOR_KEY ? 'deepMale' : 'youngMan',
    };

    segments.push(segment);
    addSpeaker(speakerKey, speakerName, kind, segmentText);

    if (kind === 'narration') {
      lastNarration = segmentText;
    }
  };

  const nextAnonymousSpeaker = (): { key: string; name: string } => {
    const number = (anonymousIndex % 2) + 1;
    anonymousIndex += 1;
    return {
      key: `character-${number}`,
      name: `شخصية ${toArabicDigits(number)}`,
    };
  };

  const addDialogue = (content: string, before: string) => {
    const inferred = inferSpeakerFromContext(`${lastNarration} ${before}`);
    const speaker =
      inferred !== null
        ? {
            key: isNarratorLabel(inferred)
              ? NARRATOR_KEY
              : normalizeSpeakerKey(inferred),
            name: isNarratorLabel(inferred) ? NARRATOR_NAME : inferred,
          }
        : nextAnonymousSpeaker();

    pushSegment(
      content,
      speaker.key === NARRATOR_KEY ? 'narration' : 'dialogue',
      speaker.key,
      speaker.name,
    );
  };

  const addNarration = (content: string) => {
    pushSegment(content, 'narration', NARRATOR_KEY, NARRATOR_NAME);
  };

  const parseQuoteLine = (line: string) => {
    let lastIndex = 0;
    let foundQuote = false;
    QUOTE_RE.lastIndex = 0;

    for (const match of line.matchAll(QUOTE_RE)) {
      foundQuote = true;
      const before = line.slice(lastIndex, match.index ?? 0);
      if (before.trim()) addNarration(before);
      addDialogue(match[1], before);
      lastIndex = (match.index ?? 0) + match[0].length;
    }

    const after = line.slice(lastIndex);
    if (after.trim()) addNarration(after);

    return foundQuote;
  };

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;

    if (/^[#*_=\-\s–—]{3,}$/u.test(line)) {
      continue;
    }

    const cleanLine = line.replace(/^#{1,6}\s*/u, '').trim();
    const explicitMatch = cleanLine.match(EXPLICIT_SPEAKER_RE);

    if (explicitMatch) {
      const label = cleanSpeakerLabel(explicitMatch[1]);
      const rest = explicitMatch[2].trim();

      if (rest.length > 0 && isValidSpeakerLabel(label, rest)) {
        const narrator = isNarratorLabel(label);
        const key = narrator ? NARRATOR_KEY : normalizeSpeakerKey(label);
        const name = narrator ? NARRATOR_NAME : label;
        pushSegment(
          rest,
          narrator ? 'narration' : 'dialogue',
          key,
          name,
        );
        continue;
      }
    }

    const dashMatch = cleanLine.match(DASH_DIALOGUE_RE);
    if (dashMatch && !cleanLine.includes('«') && !cleanLine.includes('"')) {
      const speaker = nextAnonymousSpeaker();
      pushSegment(dashMatch[1], 'dialogue', speaker.key, speaker.name);
      continue;
    }

    const hadQuotes = parseQuoteLine(cleanLine);
    if (!hadQuotes) {
      addNarration(cleanLine);
    }
  }

  const speakerList: SpeakerInfo[] = [];
  let colorIndex = 1;

  const narratorAccumulator = speakers.get(NARRATOR_KEY);
  speakerList.push({
    key: NARRATOR_KEY,
    name: NARRATOR_NAME,
    role: 'deepMale',
    colorIndex: 0,
    kind: 'narration',
    lineCount: narratorAccumulator?.count ?? 0,
    sample:
      narratorAccumulator?.sample ??
      'مرحبًا بك في الحكواتي العربي. اكتب قصتك وسأرويها لك بصوتٍ واضح.',
  });

  for (const speaker of speakers.values()) {
    if (speaker.key === NARRATOR_KEY) continue;
    speakerList.push({
      key: speaker.key,
      name: speaker.name,
      role: 'youngMan',
      colorIndex: colorIndex % CAST_COLORS.length,
      kind: speaker.kind,
      lineCount: speaker.count,
      sample: speaker.sample || speaker.name,
    });
    colorIndex += 1;
  }

  return { segments, speakers: speakerList };
}

export function buildCast(
  parsed: ParsedStory,
  narratorRole: VoiceRole,
  overrides: Partial<Record<string, VoiceRole>> = {},
): CastMember[] {
  const usedRoles = new Set<VoiceRole>([narratorRole]);
  const cast: CastMember[] = [];

  for (const speaker of parsed.speakers) {
    if (speaker.key === NARRATOR_KEY) {
      cast.push({
        ...speaker,
        role: narratorRole,
        isNarrator: true,
      });
      continue;
    }

    const override = overrides[speaker.key];
    const role =
      override && ROLES[override]
        ? override
        : guessRoleForSpeaker(
            speaker.name,
            cast.length - 1,
            narratorRole,
            usedRoles,
          );

    usedRoles.add(role);
    cast.push({
      ...speaker,
      role,
      isNarrator: false,
    });
  }

  return cast;
}

export function applyCast(
  segments: StorySegment[],
  cast: CastMember[],
  fallbackRole: VoiceRole,
): StorySegment[] {
  const roleByKey = new Map(cast.map((member) => [member.key, member.role]));
  return segments.map((segment) => ({
    ...segment,
    role: roleByKey.get(segment.speakerKey) ?? fallbackRole,
  }));
}

export function parseAndCast(
  rawText: string,
  narratorRole: VoiceRole,
  overrides: Partial<Record<string, VoiceRole>> = {},
): { parsed: ParsedStory; cast: CastMember[]; segments: StorySegment[] } {
  const parsed = parseStory(rawText);
  const cast = buildCast(parsed, narratorRole, overrides);
  const segments = applyCast(parsed.segments, cast, narratorRole);
  return { parsed, cast, segments };
}

export interface TextChunk {
  text: string;
  start: number;
  end: number;
}

function sentenceRanges(text: string): Array<{ start: number; end: number }> {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const segmenter = new Intl.Segmenter('ar', { granularity: 'sentence' });
      return Array.from(segmenter.segment(text), (part) => ({
        start: part.index,
        end: part.index + part.segment.length,
      }));
    } catch {
      // Fall through to the regex implementation.
    }
  }

  const ranges: Array<{ start: number; end: number }> = [];
  const re = /[^.!?؟\n]+[.!?؟]?/gu;
  for (const match of text.matchAll(re)) {
    const start = match.index ?? 0;
    ranges.push({ start, end: start + match[0].length });
  }
  return ranges;
}

function splitLongRange(
  text: string,
  start: number,
  end: number,
  maxLength: number,
): TextChunk[] {
  const chunks: TextChunk[] = [];
  let chunkStart = start;
  let lastBreak = -1;

  for (let index = start; index < end; index += 1) {
    const char = text[index];
    if (/[،؛,:]/u.test(char)) {
      lastBreak = index + 1;
    }

    if (index - chunkStart >= maxLength) {
      let breakAt = lastBreak;
      if (breakAt <= chunkStart) {
        const space = text.lastIndexOf(' ', index);
        breakAt = space > chunkStart ? space : index;
      }

      const raw = text.slice(chunkStart, breakAt);
      const leading = raw.length - raw.trimStart().length;
      const trailing = raw.length - raw.trimEnd().length;
      const trimmed = raw.trim();
      if (trimmed) {
        chunks.push({
          text: trimmed,
          start: chunkStart + leading,
          end: breakAt - trailing,
        });
      }

      chunkStart = breakAt;
      lastBreak = -1;
    }
  }

  const raw = text.slice(chunkStart, end);
  const leading = raw.length - raw.trimStart().length;
  const trailing = raw.length - raw.trimEnd().length;
  const trimmed = raw.trim();
  if (trimmed) {
    chunks.push({
      text: trimmed,
      start: chunkStart + leading,
      end: end - trailing,
    });
  }

  return chunks;
}

/**
 * Splits a segment into speech-friendly chunks while preserving offsets.
 * Short sentences are merged, and long sentences are split at punctuation
 * or spaces so that browsers never receive a huge utterance.
 */
export function chunkText(text: string, maxLength = 170): TextChunk[] {
  if (!text.trim()) return [];

  const ranges = sentenceRanges(text);
  const chunks: TextChunk[] = [];
  let bufferStart = -1;
  let bufferEnd = -1;

  const flush = () => {
    if (bufferStart < 0 || bufferEnd <= bufferStart) return;
    const raw = text.slice(bufferStart, bufferEnd);
    const leading = raw.length - raw.trimStart().length;
    const trailing = raw.length - raw.trimEnd().length;
    const trimmed = raw.trim();
    if (trimmed) {
      chunks.push({
        text: trimmed,
        start: bufferStart + leading,
        end: bufferEnd - trailing,
      });
    }
    bufferStart = -1;
    bufferEnd = -1;
  };

  for (const range of ranges) {
    const raw = text.slice(range.start, range.end);
    if (!raw.trim()) continue;

    if (raw.length > maxLength) {
      flush();
      chunks.push(...splitLongRange(text, range.start, range.end, maxLength));
      continue;
    }

    if (bufferStart < 0) {
      bufferStart = range.start;
      bufferEnd = range.end;
    } else if (range.end - bufferStart <= maxLength) {
      bufferEnd = range.end;
    } else {
      flush();
      bufferStart = range.start;
      bufferEnd = range.end;
    }
  }

  flush();

  // Merge tiny trailing chunks into the previous one when possible.
  const merged: TextChunk[] = [];
  for (const chunk of chunks) {
    const previous = merged[merged.length - 1];
    if (
      previous &&
      chunk.text.length < 34 &&
      chunk.end - previous.start <= maxLength
    ) {
      const raw = text.slice(previous.start, chunk.end);
      const leading = raw.length - raw.trimStart().length;
      const trailing = raw.length - raw.trimEnd().length;
      previous.text = raw.trim();
      previous.end = chunk.end - trailing;
      previous.start += leading;
    } else {
      merged.push({ ...chunk });
    }
  }

  return merged;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/u).filter(Boolean).length;
}

export function estimateSeconds(text: string, rate = 1): number {
  const words = countWords(text);
  const wordsPerMinute = 150 * Math.max(0.5, rate);
  return Math.round((words / wordsPerMinute) * 60);
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '٠ ثانية';
  if (seconds < 60) return `${toArabicDigits(Math.round(seconds))} ثانية`;
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.round(seconds % 60);
  return remainder > 0
    ? `${toArabicDigits(minutes)} د ${toArabicDigits(remainder)} ث`
    : `${toArabicDigits(minutes)} دقيقة`;
}

export function toArabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
}
