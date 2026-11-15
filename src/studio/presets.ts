export interface DeliveryPreset {
  id: string;
  label: string;
  description: string;
  /** Multiplied with the global rate. */
  rateMul: number;
  /** Added to the global pitch, in percent. */
  pitchDelta: number;
  /** Azure/Edge style name, used only when the voice advertises support. */
  ssmlStyle: string;
}

export const DELIVERY_PRESETS: DeliveryPreset[] = [
  {
    id: 'neutral',
    label: 'طبيعي',
    description: 'قراءة محايدة بلا مبالغة، تناسب أي نص.',
    rateMul: 1,
    pitchDelta: 0,
    ssmlStyle: 'general',
  },
  {
    id: 'warm',
    label: 'حكواتي دافئ',
    description: 'إيقاع أهدأ ونبرة أدفأ، مناسب للسرد القصصي.',
    rateMul: 0.96,
    pitchDelta: -2,
    ssmlStyle: 'gentle',
  },
  {
    id: 'dramatic',
    label: 'درامي',
    description: 'تؤدة ونبرة أعمق لبناء التوتر.',
    rateMul: 0.92,
    pitchDelta: -4,
    ssmlStyle: 'serious',
  },
  {
    id: 'suspense',
    label: 'تشويق',
    description: 'أبطأ وأخفض، يشدّ المستمع حتى النهاية.',
    rateMul: 0.88,
    pitchDelta: -5,
    ssmlStyle: 'serious',
  },
  {
    id: 'cheerful',
    label: 'مرِح',
    description: 'إيقاع أخفّ ونبرة أعلى للمحتوى المرح.',
    rateMul: 1.06,
    pitchDelta: 3,
    ssmlStyle: 'cheerful',
  },
  {
    id: 'news',
    label: 'نشرة أخبار',
    description: 'وضوح وإيقاع ثابت، مناسب للأخبار والتقارير.',
    rateMul: 1.02,
    pitchDelta: 0,
    ssmlStyle: 'newscast',
  },
  {
    id: 'whisper',
    label: 'همس',
    description: 'صوت منخفض وقريب، للقصص الليلية والمقاطع الحميمة.',
    rateMul: 0.94,
    pitchDelta: -2,
    ssmlStyle: 'whispering',
  },
  {
    id: 'sad',
    label: 'حزين',
    description: 'نبرة هابطة وإيقاع بطيء للمشاهد الحزينة.',
    rateMul: 0.9,
    pitchDelta: -3,
    ssmlStyle: 'sad',
  },
];

export function presetById(id: string | null | undefined): DeliveryPreset {
  return DELIVERY_PRESETS.find((preset) => preset.id === id) ?? DELIVERY_PRESETS[0];
}