import { ACCENTS, ROLES, STYLES } from '../constants';
import type {
  AccentId,
  StorySettings,
  VoiceProfile,
  VoiceRole,
} from '../types';

const FEMALE_VOICE_NAMES = [
  'salma',
  'zariyah',
  'zariya',
  'hoda',
  'laila',
  'layla',
  'muna',
  'mona',
  'amany',
  'amani',
  'sana',
  'sara',
  'sarah',
  'aya',
  'mariam',
  'maryam',
  'fatima',
  'noura',
  'nora',
  'hala',
  'iman',
  'eman',
  'yasmin',
  'yasmine',
  'lina',
  'rana',
  'dina',
  'samira',
  'jamila',
  'rawan',
  'ghada',
  'dalia',
  'heba',
  'shaimaa',
  'nesma',
  'shereen',
  'zeinab',
  'amira',
  'lubna',
  'reem',
  'rim',
  'sawsan',
  'suha',
  'dana',
  'dania',
  'ruba',
  'rasha',
  'nadia',
  'nour',
  'noor',
  'naima',
  'kamila',
  'khadija',
  'aisha',
  'asma',
  'bushra',
  'duha',
  'fadwa',
  'ghada',
  'hanan',
  'jamila',
  'lina',
  'maha',
  'manal',
  'marwa',
  'nawal',
  'nesrine',
  'rania',
  'sabah',
  'safa',
  'salwa',
  'samah',
  'siham',
  'sumaya',
  'wafa',
  'yasmeen',
  'zahra',
  'zainab',
];

const MALE_VOICE_NAMES = [
  'naayf',
  'nayef',
  'hamed',
  'hamid',
  'shakir',
  'majed',
  'maged',
  'majid',
  'tarik',
  'tariq',
  'kareem',
  'karim',
  'ahmed',
  'ahmad',
  'ali',
  'omar',
  'umar',
  'yousef',
  'yousif',
  'yusuf',
  'hassan',
  'hussein',
  'khaled',
  'fahd',
  'saud',
  'faisal',
  'sultan',
  'mazen',
  'rami',
  'sami',
  'nabil',
  'waleed',
  'walid',
  'hamza',
  'ammar',
  'ammar',
  'anas',
  'ayman',
  'bilal',
  'basel',
  'fadi',
  'fares',
  'ghassan',
  'hadi',
  'hisham',
  'imad',
  'khalil',
  'mahmoud',
  'mohamed',
  'mohammad',
  'mohammed',
  'moustafa',
  'mustafa',
  'nasser',
  'nader',
  'qasim',
  'ramzi',
  'rashid',
  'samir',
  'samer',
  'shadi',
  'suleiman',
  'tamer',
  'wassim',
  'yasser',
  'yazan',
  'ziad',
  'zaki',
];

export function isArabicVoice(voice: SpeechSynthesisVoice): boolean {
  return voice.lang?.toLowerCase().startsWith('ar') ?? false;
}

export function normalizeLang(lang: string): string {
  return lang.toLowerCase().replace('_', '-');
}

export function guessVoiceGender(
  voice: SpeechSynthesisVoice,
): 'female' | 'male' | 'unknown' {
  const name = voice.name.toLowerCase();

  if (
    /(?:female|woman|girl|أنثى|انثى|امرأة|امراه|نسائية|صوت أنثوي)/u.test(name)
  ) {
    return 'female';
  }
  if (/(?:male|man|boy|رجل|ذكر|صوت رجالي)/u.test(name)) {
    return 'male';
  }

  for (const femaleName of FEMALE_VOICE_NAMES) {
    if (name.includes(femaleName)) return 'female';
  }
  for (const maleName of MALE_VOICE_NAMES) {
    if (name.includes(maleName)) return 'male';
  }

  return 'unknown';
}

export function arabicVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return voices.filter(isArabicVoice);
}

export function exactAccentVoices(
  voices: SpeechSynthesisVoice[],
  accent: AccentId,
): SpeechSynthesisVoice[] {
  const accentLangs = ACCENTS[accent].langs.map(normalizeLang);
  return arabicVoices(voices).filter((voice) =>
    accentLangs.includes(normalizeLang(voice.lang)),
  );
}

export function voiceAvailability(
  voices: SpeechSynthesisVoice[],
  accent: AccentId,
): {
  exact: number;
  arabic: number;
  hasExact: boolean;
  hasArabic: boolean;
} {
  const arabic = arabicVoices(voices);
  const exact = exactAccentVoices(voices, accent);
  return {
    exact: exact.length,
    arabic: arabic.length,
    hasExact: exact.length > 0,
    hasArabic: arabic.length > 0,
  };
}

function scoreVoice(
  voice: SpeechSynthesisVoice,
  desiredGender: 'male' | 'female',
  accent: AccentId,
  usedURIs: Set<string>,
): number {
  const lang = normalizeLang(voice.lang);
  const accentLangs = ACCENTS[accent].langs.map(normalizeLang);
  const accentIndex = accentLangs.indexOf(lang);

  let score = 0;

  if (accentIndex >= 0) {
    score += 120 - accentIndex * 2;
  } else if (lang === 'ar') {
    score += accent === 'msa' ? 110 : 30;
  } else {
    score += 10;
  }

  const gender = guessVoiceGender(voice);
  if (gender === desiredGender) score += 30;
  else if (gender === 'unknown') score += 8;
  else score -= 12;

  if (voice.localService) score += 4;
  if (usedURIs.has(voice.voiceURI)) score -= 500;

  return score;
}

export function selectVoiceForRole(
  voices: SpeechSynthesisVoice[],
  role: VoiceRole,
  accent: AccentId,
  usedURIs: Set<string> = new Set(),
): SpeechSynthesisVoice | null {
  const available = arabicVoices(voices);
  if (available.length === 0) return null;

  const desiredGender = ROLES[role].gender;
  const ranked = [...available].sort(
    (a, b) =>
      scoreVoice(b, desiredGender, accent, usedURIs) -
      scoreVoice(a, desiredGender, accent, usedURIs),
  );

  return ranked[0] ?? null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function profileForRole(
  role: VoiceRole,
  settings: StorySettings,
  voice: SpeechSynthesisVoice | null,
): VoiceProfile {
  const roleDefinition = ROLES[role];
  const style = STYLES[settings.style];
  const stylePitch = 2 ** ((style.pitch + settings.pitch) / 12);
  const rate = clamp(roleDefinition.rate * style.rate * settings.rate, 0.5, 2);
  const pitch = clamp(roleDefinition.pitch * stylePitch, 0.3, 2);

  return {
    voice,
    voiceURI: voice?.voiceURI ?? null,
    label: voice?.name ?? 'صوت النظام الافتراضي',
    lang: voice?.lang ?? ACCENTS[settings.accent].langs[0] ?? 'ar',
    rate,
    pitch,
  };
}

export function buildRoleProfiles(params: {
  voices: SpeechSynthesisVoice[];
  settings: StorySettings;
  roles: VoiceRole[];
}): Map<VoiceRole, VoiceProfile> {
  const { voices, settings, roles } = params;
  const profiles = new Map<VoiceRole, VoiceProfile>();
  const usedURIs = new Set<string>();

  const orderedRoles: VoiceRole[] = [
    settings.role,
    ...roles.filter((role) => role !== settings.role),
  ];

  for (const role of orderedRoles) {
    if (profiles.has(role)) continue;
    const voice = selectVoiceForRole(
      voices,
      role,
      settings.accent,
      usedURIs,
    );
    if (voice) usedURIs.add(voice.voiceURI);
    profiles.set(role, profileForRole(role, settings, voice));
  }

  // Safety net: every requested role must have a profile.
  for (const role of roles) {
    if (!profiles.has(role)) {
      profiles.set(role, profileForRole(role, settings, null));
    }
  }

  return profiles;
}

export function voiceLabel(voice: SpeechSynthesisVoice | null): string {
  if (!voice) return 'صوت النظام الافتراضي';
  return `${voice.name} · ${voice.lang}`;
}

export function voiceShortName(voice: SpeechSynthesisVoice): string {
  return voice.name
    .replace(/^Microsoft\s+/iu, '')
    .replace(/\s*-\s*Arabic.*$/iu, '')
    .replace(/\s*\(Arabic.*\)$/iu, '')
    .trim();
}
