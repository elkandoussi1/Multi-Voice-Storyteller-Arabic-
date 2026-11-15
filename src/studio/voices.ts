import type { Gender, ProviderId, VoiceOption } from './types';

/** Stable key across providers: the same voice id can exist in Edge and Azure. */
export function voiceKey(voice: { provider: ProviderId; id: string }): string {
  return `${voice.provider}:${voice.id}`;
}

export interface LocaleMeta {
  /** Arabic label shown in the picker. */
  label: string;
  flag: string;
  /** Grouping used by the picker, e.g. «اللهجات العربية». */
  family: string;
  /** Arabic-first locales sort before world languages. */
  arabic: boolean;
}

const ARABIC_FAMILY = 'اللهجات العربية';
const WORLD_FAMILY = 'لغات العالم';

function ar(label: string, flag: string): LocaleMeta {
  return { label, flag, family: ARABIC_FAMILY, arabic: true };
}

function world(label: string, flag: string): LocaleMeta {
  return { label, flag, family: WORLD_FAMILY, arabic: false };
}

export const LOCALES: Record<string, LocaleMeta> = {
  ar: ar('العربية الفصحى', '🌙'),
  'ar-SA': ar('السعودية', '🇸🇦'),
  'ar-EG': ar('مصر', '🇪🇬'),
  'ar-AE': ar('الإمارات', '🇦🇪'),
  'ar-MA': ar('المغرب', '🇲🇦'),
  'ar-DZ': ar('الجزائر', '🇩🇿'),
  'ar-TN': ar('تونس', '🇹🇳'),
  'ar-LY': ar('ليبيا', '🇱🇾'),
  'ar-SY': ar('سوريا', '🇸🇾'),
  'ar-JO': ar('الأردن', '🇯🇴'),
  'ar-LB': ar('لبنان', '🇱🇧'),
  'ar-IQ': ar('العراق', '🇮🇶'),
  'ar-KW': ar('الكويت', '🇰🇼'),
  'ar-QA': ar('قطر', '🇶🇦'),
  'ar-BH': ar('البحرين', '🇧🇭'),
  'ar-OM': ar('عُمان', '🇴🇲'),
  'ar-YE': ar('اليمن', '🇾🇪'),
  'en-US': world('الإنجليزية (أمريكية)', '🇺🇸'),
  'en-GB': world('الإنجليزية (بريطانية)', '🇬🇧'),
  'en-AU': world('الإنجليزية (أسترالية)', '🇦🇺'),
  'en-IN': world('الإنجليزية (هندية)', '🇮🇳'),
  'fr-FR': world('الفرنسية', '🇫🇷'),
  'fr-CA': world('الفرنسية (كندية)', '🇨🇦'),
  'de-DE': world('الألمانية', '🇩🇪'),
  'es-ES': world('الإسبانية', '🇪🇸'),
  'es-MX': world('الإسبانية (مكسيكية)', '🇲🇽'),
  'it-IT': world('الإيطالية', '🇮🇹'),
  'pt-BR': world('البرتغالية (برازيلية)', '🇧🇷'),
  'pt-PT': world('البرتغالية', '🇵🇹'),
  'ru-RU': world('الروسية', '🇷🇺'),
  'tr-TR': world('التركية', '🇹🇷'),
  'fa-IR': world('الفارسية', '🇮🇷'),
  'ur-PK': world('الأردية', '🇵🇰'),
  'he-IL': world('العبرية', '🇮🇱'),
  'hi-IN': world('الهندية', '🇮🇳'),
  'bn-IN': world('البنغالية', '🇧🇩'),
  'ta-IN': world('التاميلية', '🇮🇳'),
  'id-ID': world('الإندونيسية', '🇮🇩'),
  'ms-MY': world('الماليزية', '🇲🇾'),
  'th-TH': world('التايلاندية', '🇹🇭'),
  'vi-VN': world('الفيتنامية', '🇻🇳'),
  'ja-JP': world('اليابانية', '🇯🇵'),
  'ko-KR': world('الكورية', '🇰🇷'),
  'zh-CN': world('الصينية (مبسطة)', '🇨🇳'),
  'zh-TW': world('الصينية (تقليدية)', '🇹🇼'),
  'nl-NL': world('الهولندية', '🇳🇱'),
  'pl-PL': world('البولندية', '🇵🇱'),
  'sv-SE': world('السويدية', '🇸🇪'),
  'da-DK': world('الدنماركية', '🇩🇰'),
  'nb-NO': world('النرويجية', '🇳🇴'),
  'fi-FI': world('الفنلندية', '🇫🇮'),
  'cs-CZ': world('التشيكية', '🇨🇿'),
  'sk-SK': world('السلوفاكية', '🇸🇰'),
  'hu-HU': world('الهنغارية', '🇭🇺'),
  'ro-RO': world('الرومانية', '🇷🇴'),
  'el-GR': world('اليونانية', '🇬🇷'),
  'uk-UA': world('الأوكرانية', '🇺🇦'),
  'bg-BG': world('البلغارية', '🇧🇬'),
  'hr-HR': world('الكرواتية', '🇭🇷'),
  'sr-RS': world('الصربية', '🇷🇸'),
  'sl-SI': world('السلوفينية', '🇸🇮'),
  'lt-LT': world('الليتوانية', '🇱🇹'),
  'lv-LV': world('اللاتفية', '🇱🇻'),
  'et-EE': world('الإستونية', '🇪🇪'),
  'ca-ES': world('الكاتالونية', '🇪🇸'),
  'af-ZA': world('الأفريكانية', '🇿🇦'),
  'sw-KE': world('السواحيلية', '🇰🇪'),
  'am-ET': world('الأمهرية', '🇪🇹'),
  'fil-PH': world('الفلبينية', '🇵🇭'),
  'kk-KZ': world('الكازاخية', '🇰🇿'),
  'az-AZ': world('الأذرية', '🇦🇿'),
  'uz-UZ': world('الأوزبكية', '🇺🇿'),
  'ka-GE': world('الجورجية', '🇬🇪'),
  'hy-AM': world('الأرمينية', '🇦🇲'),
  'mn-MN': world('المنغولية', '🇲🇳'),
  'ne-NP': world('النيبالية', '🇳🇵'),
  'si-LK': world('السنهالية', '🇱🇰'),
  'km-KH': world('الخميرية', '🇰🇭'),
  'lo-LA': world('اللاوية', '🇱🇦'),
  'my-MM': world('البورمية', '🇲🇲'),
  'is-IS': world('الأيسلندية', '🇮🇸'),
  'ga-IE': world('الأيرلندية', '🇮🇪'),
  'cy-GB': world('الويلزية', '🏴'),
};

export function localeMeta(locale: string): LocaleMeta {
  const exact = LOCALES[locale];
  if (exact) return exact;
  const base = locale.split('-')[0];
  if (LOCALES[base]) return LOCALES[base];
  return { label: locale, flag: '🌍', family: WORLD_FAMILY, arabic: base === 'ar' };
}

/** «ar-EG» → «Arabic (Egypt)» style label, kept for SRT metadata. */
export function localeLabel(locale: string): string {
  return localeMeta(locale).label;
}

export function isArabicLocale(locale: string): boolean {
  return locale.toLowerCase().startsWith('ar');
}

type VoiceRow = [locale: string, shortName: string, name: string, gender: Gender];

/**
 * Curated fallback list. Once a provider is connected we always prefer the
 * live catalogue the provider returns, because it is the authoritative one.
 * This list keeps the picker usable, and Arabic-first, before setup.
 */
const EDGE_ROWS: VoiceRow[] = [
  // Modern Standard Arabic
  ['ar', 'ar-SA-HamedNeural', 'حامد', 'male'],
  ['ar', 'ar-SA-ZariyahNeural', 'زارية', 'female'],

  // Dialects
  ['ar-EG', 'ar-EG-ShakirNeural', 'شاكر', 'male'],
  ['ar-EG', 'ar-EG-SalmaNeural', 'سلمى', 'female'],
  ['ar-SA', 'ar-SA-HamedNeural', 'حامد', 'male'],
  ['ar-SA', 'ar-SA-ZariyahNeural', 'زارية', 'female'],
  ['ar-AE', 'ar-AE-HamdanNeural', 'حمدان', 'male'],
  ['ar-AE', 'ar-AE-FatimaNeural', 'فاطمة', 'female'],
  ['ar-MA', 'ar-MA-JamalNeural', 'جمال', 'male'],
  ['ar-MA', 'ar-MA-MounaNeural', 'منى', 'female'],
  ['ar-DZ', 'ar-DZ-IsmaelNeural', 'إسماعيل', 'male'],
  ['ar-DZ', 'ar-DZ-AminaNeural', 'أمينة', 'female'],
  ['ar-TN', 'ar-TN-HediNeural', 'هادي', 'male'],
  ['ar-TN', 'ar-TN-ReemNeural', 'ريم', 'female'],
  ['ar-SY', 'ar-SY-LaithNeural', 'ليث', 'male'],
  ['ar-SY', 'ar-SY-AmanyNeural', 'أماني', 'female'],
  ['ar-JO', 'ar-JO-TaimNeural', 'تيم', 'male'],
  ['ar-JO', 'ar-JO-SanaNeural', 'سناء', 'female'],
  ['ar-LB', 'ar-LB-RamiNeural', 'رامي', 'male'],
  ['ar-LB', 'ar-LB-LaylaNeural', 'ليلى', 'female'],
  ['ar-IQ', 'ar-IQ-BasselNeural', 'باسل', 'male'],
  ['ar-IQ', 'ar-IQ-RanaNeural', 'رنا', 'female'],
  ['ar-KW', 'ar-KW-FahedNeural', 'فهد', 'male'],
  ['ar-KW', 'ar-KW-NouraNeural', 'نورة', 'female'],
  ['ar-QA', 'ar-QA-MoazNeural', 'معاذ', 'male'],
  ['ar-QA', 'ar-QA-AmalNeural', 'أمل', 'female'],
  ['ar-BH', 'ar-BH-AliNeural', 'علي', 'male'],
  ['ar-BH', 'ar-BH-LailaNeural', 'ليلى', 'female'],
  ['ar-OM', 'ar-OM-AbdullahNeural', 'عبدالله', 'male'],
  ['ar-OM', 'ar-OM-AishaNeural', 'عائشة', 'female'],
  ['ar-YE', 'ar-YE-SalehNeural', 'صالح', 'male'],
  ['ar-YE', 'ar-YE-MaryamNeural', 'مريم', 'female'],
  ['ar-LY', 'ar-LY-ImanNeural', 'إيمان', 'female'],

  // World languages
  ['en-US', 'en-US-AriaNeural', 'Aria', 'female'],
  ['en-US', 'en-US-GuyNeural', 'Guy', 'male'],
  ['en-US', 'en-US-JennyNeural', 'Jenny', 'female'],
  ['en-US', 'en-US-ChristopherNeural', 'Christopher', 'male'],
  ['en-GB', 'en-GB-SoniaNeural', 'Sonia', 'female'],
  ['en-GB', 'en-GB-RyanNeural', 'Ryan', 'male'],
  ['en-AU', 'en-AU-NatashaNeural', 'Natasha', 'female'],
  ['en-AU', 'en-AU-WilliamNeural', 'William', 'male'],
  ['en-IN', 'en-IN-NeerjaNeural', 'Neerja', 'female'],
  ['en-IN', 'en-IN-PrabhatNeural', 'Prabhat', 'male'],
  ['fr-FR', 'fr-FR-DeniseNeural', 'Denise', 'female'],
  ['fr-FR', 'fr-FR-HenriNeural', 'Henri', 'male'],
  ['fr-CA', 'fr-CA-SylvieNeural', 'Sylvie', 'female'],
  ['fr-CA', 'fr-CA-AntoineNeural', 'Antoine', 'male'],
  ['de-DE', 'de-DE-KatjaNeural', 'Katja', 'female'],
  ['de-DE', 'de-DE-ConradNeural', 'Conrad', 'male'],
  ['es-ES', 'es-ES-ElviraNeural', 'Elvira', 'female'],
  ['es-ES', 'es-ES-AlvaroNeural', 'Álvaro', 'male'],
  ['es-MX', 'es-MX-DaliaNeural', 'Dalia', 'female'],
  ['es-MX', 'es-MX-JorgeNeural', 'Jorge', 'male'],
  ['it-IT', 'it-IT-ElsaNeural', 'Elsa', 'female'],
  ['it-IT', 'it-IT-DiegoNeural', 'Diego', 'male'],
  ['pt-BR', 'pt-BR-FranciscaNeural', 'Francisca', 'female'],
  ['pt-BR', 'pt-BR-AntonioNeural', 'Antônio', 'male'],
  ['pt-PT', 'pt-PT-FernandaNeural', 'Fernanda', 'female'],
  ['pt-PT', 'pt-PT-DuarteNeural', 'Duarte', 'male'],
  ['ru-RU', 'ru-RU-SvetlanaNeural', 'Svetlana', 'female'],
  ['ru-RU', 'ru-RU-DmitryNeural', 'Dmitry', 'male'],
  ['tr-TR', 'tr-TR-EmelNeural', 'Emel', 'female'],
  ['tr-TR', 'tr-TR-AhmetNeural', 'Ahmet', 'male'],
  ['fa-IR', 'fa-IR-DilaraNeural', 'Dilara', 'female'],
  ['fa-IR', 'fa-IR-FaridNeural', 'Farid', 'male'],
  ['ur-PK', 'ur-PK-UzmaNeural', 'Uzma', 'female'],
  ['ur-PK', 'ur-PK-AsadNeural', 'Asad', 'male'],
  ['he-IL', 'he-IL-HilaNeural', 'Hila', 'female'],
  ['he-IL', 'he-IL-AvriNeural', 'Avri', 'male'],
  ['hi-IN', 'hi-IN-SwaraNeural', 'Swara', 'female'],
  ['hi-IN', 'hi-IN-MadhurNeural', 'Madhur', 'male'],
  ['bn-IN', 'bn-IN-TanishaaNeural', 'Tanishaa', 'female'],
  ['bn-IN', 'bn-IN-BashkarNeural', 'Bashkar', 'male'],
  ['ta-IN', 'ta-IN-PallaviNeural', 'Pallavi', 'female'],
  ['ta-IN', 'ta-IN-ValluvarNeural', 'Valluvar', 'male'],
  ['id-ID', 'id-ID-GadisNeural', 'Gadis', 'female'],
  ['id-ID', 'id-ID-ArdiNeural', 'Ardi', 'male'],
  ['ms-MY', 'ms-MY-YasminNeural', 'Yasmin', 'female'],
  ['ms-MY', 'ms-MY-OsmanNeural', 'Osman', 'male'],
  ['th-TH', 'th-TH-PremwadeeNeural', 'Premwadee', 'female'],
  ['th-TH', 'th-TH-NiwatNeural', 'Niwat', 'male'],
  ['vi-VN', 'vi-VN-HoaiMyNeural', 'HoaiMy', 'female'],
  ['vi-VN', 'vi-VN-NamMinhNeural', 'NamMinh', 'male'],
  ['ja-JP', 'ja-JP-NanamiNeural', 'Nanami', 'female'],
  ['ja-JP', 'ja-JP-KeitaNeural', 'Keita', 'male'],
  ['ko-KR', 'ko-KR-SunHiNeural', 'SunHi', 'female'],
  ['ko-KR', 'ko-KR-InJoonNeural', 'InJoon', 'male'],
  ['zh-CN', 'zh-CN-XiaoxiaoNeural', '晓晓', 'female'],
  ['zh-CN', 'zh-CN-YunxiNeural', '云希', 'male'],
  ['zh-TW', 'zh-TW-HsiaoChenNeural', '曉臻', 'female'],
  ['zh-TW', 'zh-TW-YunJheNeural', '雲哲', 'male'],
  ['nl-NL', 'nl-NL-ColetteNeural', 'Colette', 'female'],
  ['nl-NL', 'nl-NL-MaartenNeural', 'Maarten', 'male'],
  ['pl-PL', 'pl-PL-ZofiaNeural', 'Zofia', 'female'],
  ['pl-PL', 'pl-PL-MarekNeural', 'Marek', 'male'],
  ['sv-SE', 'sv-SE-SofieNeural', 'Sofie', 'female'],
  ['sv-SE', 'sv-SE-MattiasNeural', 'Mattias', 'male'],
  ['da-DK', 'da-DK-ChristelNeural', 'Christel', 'female'],
  ['da-DK', 'da-DK-JeppeNeural', 'Jeppe', 'male'],
  ['nb-NO', 'nb-NO-PernilleNeural', 'Pernille', 'female'],
  ['nb-NO', 'nb-NO-FinnNeural', 'Finn', 'male'],
  ['fi-FI', 'fi-FI-NooraNeural', 'Noora', 'female'],
  ['fi-FI', 'fi-FI-HarriNeural', 'Harri', 'male'],
  ['cs-CZ', 'cs-CZ-VlastaNeural', 'Vlasta', 'female'],
  ['cs-CZ', 'cs-CZ-AntoninNeural', 'Antonín', 'male'],
  ['sk-SK', 'sk-SK-ViktoriaNeural', 'Viktória', 'female'],
  ['sk-SK', 'sk-SK-LukasNeural', 'Lukáš', 'male'],
  ['hu-HU', 'hu-HU-NoemiNeural', 'Noémi', 'female'],
  ['hu-HU', 'hu-HU-TamasNeural', 'Tamás', 'male'],
  ['ro-RO', 'ro-RO-AlinaNeural', 'Alina', 'female'],
  ['ro-RO', 'ro-RO-EmilNeural', 'Emil', 'male'],
  ['el-GR', 'el-GR-AthinaNeural', 'Athina', 'female'],
  ['el-GR', 'el-GR-NestorasNeural', 'Nestoras', 'male'],
  ['uk-UA', 'uk-UA-PolinaNeural', 'Polina', 'female'],
  ['uk-UA', 'uk-UA-OstapNeural', 'Ostap', 'male'],
  ['bg-BG', 'bg-BG-DariaNeural', 'Daria', 'female'],
  ['bg-BG', 'bg-BG-BorislavNeural', 'Borislav', 'male'],
  ['hr-HR', 'hr-HR-GabrijelaNeural', 'Gabrijela', 'female'],
  ['hr-HR', 'hr-HR-SreckoNeural', 'Srećko', 'male'],
  ['sl-SI', 'sl-SI-PetraNeural', 'Petra', 'female'],
  ['sl-SI', 'sl-SI-RokNeural', 'Rok', 'male'],
  ['lt-LT', 'lt-LT-OnaNeural', 'Ona', 'female'],
  ['lt-LT', 'lt-LT-LeonasNeural', 'Leonas', 'male'],
  ['lv-LV', 'lv-LV-EveritaNeural', 'Everita', 'female'],
  ['lv-LV', 'lv-LV-NilsNeural', 'Nils', 'male'],
  ['et-EE', 'et-EE-AnuNeural', 'Anu', 'female'],
  ['et-EE', 'et-EE-KertNeural', 'Kert', 'male'],
  ['ca-ES', 'ca-ES-JoanaNeural', 'Joana', 'female'],
  ['ca-ES', 'ca-ES-EnricNeural', 'Enric', 'male'],
  ['af-ZA', 'af-ZA-AdriNeural', 'Adri', 'female'],
  ['af-ZA', 'af-ZA-WillemNeural', 'Willem', 'male'],
  ['sw-KE', 'sw-KE-ZuriNeural', 'Zuri', 'female'],
  ['sw-KE', 'sw-KE-RafikiNeural', 'Rafiki', 'male'],
  ['am-ET', 'am-ET-MekdesNeural', 'Mekdes', 'female'],
  ['am-ET', 'am-ET-AmehaNeural', 'Ameha', 'male'],
  ['fil-PH', 'fil-PH-BlessicaNeural', 'Blessica', 'female'],
  ['fil-PH', 'fil-PH-AngeloNeural', 'Angelo', 'male'],
  ['kk-KZ', 'kk-KZ-AigulNeural', 'Aigul', 'female'],
  ['kk-KZ', 'kk-KZ-DauletNeural', 'Daulet', 'male'],
  ['az-AZ', 'az-AZ-BanuNeural', 'Banu', 'female'],
  ['az-AZ', 'az-AZ-BabekNeural', 'Babek', 'male'],
  ['uz-UZ', 'uz-UZ-MadinaNeural', 'Madina', 'female'],
  ['uz-UZ', 'uz-UZ-SardorNeural', 'Sardor', 'male'],
  ['is-IS', 'is-IS-GudrunNeural', 'Guðrún', 'female'],
  ['is-IS', 'is-IS-GunnarNeural', 'Gunnar', 'male'],
  ['ga-IE', 'ga-IE-OrlaNeural', 'Orla', 'female'],
  ['ga-IE', 'ga-IE-ColmNeural', 'Colm', 'male'],
  ['cy-GB', 'cy-GB-NiaNeural', 'Nia', 'female'],
  ['cy-GB', 'cy-GB-AledNeural', 'Aled', 'male'],
];

export const STATIC_EDGE_VOICES: VoiceOption[] = EDGE_ROWS.map(
  ([locale, id, name, gender]) => ({
    id,
    name,
    locale,
    gender,
    provider: 'edge' as const,
  }),
);

export const EDGE_STYLES = [
  'general',
  'cheerful',
  'sad',
  'angry',
  'fearful',
  'gentle',
  'serious',
  'narration-professional',
  'newscast',
  'whispering',
  'excited',
  'friendly',
  'hopeful',
  'shouting',
  'terrified',
  'unfriendly',
] as const;

export const ARABIC_STYLE_LABELS: Record<string, string> = {
  general: 'طبيعي',
  cheerful: 'مرِح',
  sad: 'حزين',
  angry: 'غاضب',
  fearful: 'خائف',
  gentle: 'هادئ ولطيف',
  serious: 'جاد',
  'narration-professional': 'سرد احترافي',
  newscast: 'نشرة أخبار',
  whispering: 'همس',
  excited: 'متحمّس',
  friendly: 'ودود',
  hopeful: 'متفائل',
  shouting: 'صارخ',
  terrified: 'مرتعب',
  unfriendly: 'جاف',
};

export function sortVoices(voices: VoiceOption[]): VoiceOption[] {
  return [...voices].sort((a, b) => {
    const aAr = isArabicLocale(a.locale) ? 0 : 1;
    const bAr = isArabicLocale(b.locale) ? 0 : 1;
    if (aAr !== bAr) return aAr - bAr;
    if (a.locale !== b.locale) return a.locale.localeCompare(b.locale);
    if (a.gender !== b.gender) return a.gender === 'female' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export function groupByLocale(
  voices: VoiceOption[],
): Array<{ locale: string; meta: LocaleMeta; voices: VoiceOption[] }> {
  const buckets = new Map<string, VoiceOption[]>();
  for (const voice of voices) {
    const list = buckets.get(voice.locale);
    if (list) list.push(voice);
    else buckets.set(voice.locale, [voice]);
  }

  return [...buckets.entries()]
    .map(([locale, list]) => ({
      locale,
      meta: localeMeta(locale),
      voices: list,
    }))
    .sort((a, b) => {
      if (a.meta.arabic !== b.meta.arabic) return a.meta.arabic ? -1 : 1;
      return a.locale.localeCompare(b.locale);
    });
}

export function voiceById(
  voices: VoiceOption[],
  id: string | null | undefined,
): VoiceOption | null {
  if (!id) return null;
  return voices.find((voice) => voice.id === id) ?? null;
}

export function pickDefaultVoice(
  voices: VoiceOption[],
  gender: Gender | 'any' = 'any',
): VoiceOption | null {
  const arabic = voices.filter((voice) => isArabicLocale(voice.locale));
  const pool = arabic.length > 0 ? arabic : voices;
  if (pool.length === 0) return null;
  if (gender !== 'any') {
    const match = pool.find((voice) => voice.gender === gender);
    if (match) return match;
  }
  return pool[0];
}

/** Best guess for a speaker, based on the role the parser assigned. */
export function pickVoiceForGender(
  voices: VoiceOption[],
  gender: Gender,
  arabicText = true,
): VoiceOption | null {
  if (voices.length === 0) return null;
  const arabic = voices.filter((voice) => isArabicLocale(voice.locale));
  const nonArabic = voices.filter((voice) => !isArabicLocale(voice.locale));
  const preferred = arabicText
    ? arabic.length > 0
      ? arabic
      : voices
    : nonArabic.length > 0
      ? nonArabic
      : voices;

  return (
    preferred.find((voice) => voice.gender === gender) ??
    preferred.find((voice) => voice.gender === 'neutral') ??
    preferred[0]
  );
}