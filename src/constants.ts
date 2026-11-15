import type {
  AccentDefinition,
  AccentId,
  RoleDefinition,
  StorySettings,
  StyleDefinition,
  StyleId,
  VoiceRole,
} from './types';

export const APP_NAME = 'استوديو الحكواتي';
export const APP_TAGLINE = 'تعليق صوتي طبيعي بكل اللغات واللهجات';
export const STORAGE_KEY_STORY = 'hakawati:story:v2';
export const STORAGE_KEY_SETTINGS = 'hakawati:settings:v2';
export const STORAGE_KEY_CAST = 'hakawati:cast:v2';
export const STORAGE_KEY_INSTALL_DISMISSED = 'hakawati:install-dismissed:v1';
export const NARRATOR_KEY = '__narrator__';
export const NARRATOR_NAME = 'الراوي';

export const MAX_STORY_LENGTH = 30000;
export const MAX_EXPORT_LENGTH = 8000;

export const ROLES: Record<VoiceRole, RoleDefinition> = {
  deepMale: {
    id: 'deepMale',
    label: 'رجل بصوت عميق',
    shortLabel: 'صوت عميق',
    description: 'نبرة منخفضة ووقورة تناسب السرد الملحمي والوثائقيات.',
    emoji: '🎙️',
    pitch: 0.72,
    rate: 0.9,
    gender: 'male',
  },
  elderlyMan: {
    id: 'elderlyMan',
    label: 'رجل مسن (حكواتي)',
    shortLabel: 'حكواتي',
    description: 'صوت الجدّ الحكيم، هادئ وبطيء، للحكايات التراثية.',
    emoji: '🧔',
    pitch: 0.62,
    rate: 0.82,
    gender: 'male',
  },
  youngMan: {
    id: 'youngMan',
    label: 'شاب',
    shortLabel: 'شاب',
    description: 'صوت شاب طبيعي للمغامرات والحوارات العصرية.',
    emoji: '👦',
    pitch: 1,
    rate: 1,
    gender: 'male',
  },
  youngWoman: {
    id: 'youngWoman',
    label: 'شابة',
    shortLabel: 'شابة',
    description: 'صوت أنثوي هادئ وواضح للسرد والتعليم.',
    emoji: '👩',
    pitch: 1.18,
    rate: 0.98,
    gender: 'female',
  },
  elderlyWoman: {
    id: 'elderlyWoman',
    label: 'امرأة مسنة (جدة)',
    shortLabel: 'جدة',
    description: 'صوت الجدة الدافئ، مثالي للحكايات العائلية.',
    emoji: '👵',
    pitch: 1.02,
    rate: 0.8,
    gender: 'female',
  },
  childBoy: {
    id: 'childBoy',
    label: 'طفل',
    shortLabel: 'طفل',
    description: 'صوت طفل مرح يناسب قصص الأطفال.',
    emoji: '🧒',
    pitch: 1.45,
    rate: 1.06,
    gender: 'male',
  },
  childGirl: {
    id: 'childGirl',
    label: 'طفلة',
    shortLabel: 'طفلة',
    description: 'صوت طفلة صغيرة لطيفة للحكايات المصوّرة.',
    emoji: '👧',
    pitch: 1.55,
    rate: 1.08,
    gender: 'female',
  },
};

export const ROLE_OPTIONS: VoiceRole[] = [
  'deepMale',
  'elderlyMan',
  'youngMan',
  'youngWoman',
  'elderlyWoman',
  'childBoy',
  'childGirl',
];

export const ACCENTS: Record<AccentId, AccentDefinition> = {
  msa: {
    id: 'msa',
    label: 'العربية الفصحى',
    shortLabel: 'فصحى',
    emoji: '🌙',
    langs: ['ar'],
  },
  egyptian: {
    id: 'egyptian',
    label: 'اللهجة المصرية',
    shortLabel: 'مصرية',
    emoji: '🇪🇬',
    langs: ['ar-eg'],
  },
  saudi: {
    id: 'saudi',
    label: 'اللهجة السعودية',
    shortLabel: 'سعودية',
    emoji: '🇸🇦',
    langs: ['ar-sa'],
  },
  gulf: {
    id: 'gulf',
    label: 'اللهجة الخليجية',
    shortLabel: 'خليجية',
    emoji: '🌊',
    langs: ['ar-ae', 'ar-kw', 'ar-qa', 'ar-bh', 'ar-om'],
  },
  levantine: {
    id: 'levantine',
    label: 'اللهجة الشامية',
    shortLabel: 'شامية',
    emoji: '🫒',
    langs: ['ar-lb', 'ar-sy', 'ar-jo', 'ar-ps'],
  },
  maghrebi: {
    id: 'maghrebi',
    label: 'اللهجة المغاربية',
    shortLabel: 'مغاربية',
    emoji: '🏜️',
    langs: ['ar-ma', 'ar-dz', 'ar-tn', 'ar-ly'],
  },
  iraqi: {
    id: 'iraqi',
    label: 'اللهجة العراقية',
    shortLabel: 'عراقية',
    emoji: '🌴',
    langs: ['ar-iq'],
  },
  sudanese: {
    id: 'sudanese',
    label: 'اللهجة السودانية',
    shortLabel: 'سودانية',
    emoji: '🌾',
    langs: ['ar-sd'],
  },
};

export const ACCENT_OPTIONS: AccentId[] = [
  'msa',
  'egyptian',
  'saudi',
  'gulf',
  'levantine',
  'maghrebi',
  'iraqi',
  'sudanese',
];

export const STYLES: Record<StyleId, StyleDefinition> = {
  storytelling: {
    id: 'storytelling',
    label: 'حكواتي',
    description: 'إلقاء طبيعي متوازن، مناسب لمعظم القصص.',
    emoji: '📖',
    rate: 1,
    pitch: 0,
  },
  mystery: {
    id: 'mystery',
    label: 'غموض وتشويق',
    description: 'إيقاع أبطأ ونبرة أعمق لبناء التوتر.',
    emoji: '🕵️',
    rate: 0.94,
    pitch: -2,
  },
  horror: {
    id: 'horror',
    label: 'رعب وإثارة',
    description: 'تؤدة وتمديد للنبرة لإضفاء جوّ مرعب.',
    emoji: '🕯️',
    rate: 0.88,
    pitch: -4,
  },
  comedy: {
    id: 'comedy',
    label: 'كوميدي',
    description: 'إيقاع أخفّ ونبرة أكثر حيوية.',
    emoji: '🎭',
    rate: 1.06,
    pitch: 1.5,
  },
  educational: {
    id: 'educational',
    label: 'تعليمي',
    description: 'وضوح وبطء بسيط ليسهل المتابعة.',
    emoji: '🎓',
    rate: 0.96,
    pitch: 0,
  },
};

export const STYLE_OPTIONS: StyleId[] = [
  'storytelling',
  'mystery',
  'horror',
  'comedy',
  'educational',
];

export const CAST_COLORS = [
  { name: 'gold', hex: '#f4c46a', soft: 'rgba(244, 196, 106, 0.14)' },
  { name: 'teal', hex: '#4fd1c5', soft: 'rgba(79, 209, 197, 0.14)' },
  { name: 'rose', hex: '#f472b6', soft: 'rgba(244, 114, 182, 0.14)' },
  { name: 'violet', hex: '#a78bfa', soft: 'rgba(167, 139, 250, 0.14)' },
  { name: 'sky', hex: '#60a5fa', soft: 'rgba(96, 165, 250, 0.14)' },
  { name: 'orange', hex: '#fb923c', soft: 'rgba(251, 146, 60, 0.14)' },
];

export const DEFAULT_SETTINGS: StorySettings = {
  role: 'deepMale',
  accent: 'msa',
  style: 'storytelling',
  rate: 1,
  pitch: 0,
  volume: 1,
  multiVoice: true,
  autoScroll: true,
};

export const SAMPLE_STORIES: Array<{
  id: string;
  title: string;
  subtitle: string;
  text: string;
}> = [
  {
    id: 'woodcutter',
    title: 'الحطّاب والنجمة',
    subtitle: 'حكاية عن الطيبة والنور',
    text: `الراوي: في قديم الزمان، كان هناك حطّابٌ طيّب يعيش عند أطراف الغابة. وفي ليلةٍ شديدة البرودة، وجد نجمةً صغيرةً سقطت من السماء.

الحطاب: لا تخافي أيتها الصغيرة، سأدفئك حتى تتعافى.

النجمة: لكنني لا أستطيع العودة إلى السماء وحدي، فنوري يخبو كلما ابتعدت عن أهلي.

الراوي: ففكّر الحطّاب طويلًا، ثم جمع حطبًا كثيرًا وأشعل نارًا عالية. ولمّا ارتفع الدخان، انفتحت السماء ومدّت يدًا من ضوء.

النجمة: شكرًا لك أيها الحطّاب الطيب. خذ هذه القطعة من ضوئي، وستضيء لك الطريق كلما شعرت بالوحدة.

الراوي: ومنذ ذلك اليوم، صار الحطّاب يرى نجمةً صغيرةً تلمع فوق كوخه، ويعرف أن الطيبة لا تضيع أبدًا.`,
  },
  {
    id: 'library',
    title: 'سرّ المكتبة',
    subtitle: 'لغز في منتصف الليل',
    text: `سرّ المكتبة

الراوي: في زاويةٍ هادئة من مكتبة المدينة القديمة، لاحظت سلمى كتابًا لا يظهر على أي رفّ إلا عند منتصف الليل.

سلمى: عجيب! العنوان يتغيّر كلما اقتربت منه. الآن يقول: «حكاية لم تُكتب بعد».

أمين المكتبة: هذا الكتاب لا يُقرأ بالعين يا سلمى. إنه يقرأ القارئ أولًا.

سلمى: وماذا يحدث لمن يفتحه؟

أمين المكتبة: يرى الحكاية التي كان سيؤلفها لو لم يخف يومًا.

الراوي: أخذت سلمى نفسًا عميقًا، وفتحت الكتاب. فوجدت صفحةً بيضاء، وفي أعلاها جملة واحدة: «ابدئي من هنا».`,
  },
  {
    id: 'moon',
    title: 'رحلة إلى القمر',
    subtitle: 'حكاية قبل النوم',
    text: `رحلة إلى القمر

الراوي: كان يوسف يظن أن القمر مصباحٌ كبير معلّق في السماء. وفي ليلةٍ صافية، قرر أن يبني صاروخًا من صناديق الكرتون.

يوسف: أمي، أمي! هل يمكن أن أصعد إلى القمر قبل أن ينطفئ؟

الأم: القمر لا ينطفئ يا يوسف، لكنه يغيّر شكله كل ليلة. تعال، سأحكي لك سرّه.

يوسف: أحبّ السرّ… لكنني سأبني الصاروخ مع ذلك!

الراوي: ضحكت الأم، وأضاءت مصباحًا صغيرًا، وقالت إن القمر يشبه قلبًا يضيء من الداخل.

الأم: كلما كان القلب طيبًا، ظلّ الضوء فيه حتى في أحلك الليالي.

يوسف: إذن سأجعل قلبي قمرًا، وسأضيء لكل من يخاف الظلام.`,
  },
];

export const INITIAL_STORY = SAMPLE_STORIES[0].text;

export const ROLE_HINTS: Array<{
  test: RegExp;
  role: VoiceRole;
  reason: string;
}> = [
  { test: /(?:جدّ|جد|جدي|جدتي|جدة|عجوز|شيخ|حكيم|حكواتي|مسنّ|مسن|كبير السن)/u, role: 'elderlyMan', reason: 'مسن' },
  { test: /(?:طفل|طفلة|ولد|بنت|صبي|صبية|رضيع|صغير|صغيرة)/u, role: 'childBoy', reason: 'طفل' },
  { test: /(?:أم|ام|أخت|اخت|زوجة|ملكة|أميرة|امرأة|سيدة|فتاة|شابة|بنت)/u, role: 'youngWoman', reason: 'أنثى' },
];
