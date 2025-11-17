import { VoiceRole, Accent, Style } from './types';

export const VOICE_ROLE_OPTIONS: VoiceRole[] = [
  VoiceRole.DeepMale,
  VoiceRole.YoungMan,
  VoiceRole.YoungWoman,
  VoiceRole.ChildBoy,
  VoiceRole.ChildGirl,
  VoiceRole.ElderlyMan,
];

export const ACCENT_OPTIONS: Accent[] = [Accent.Egyptian, Accent.Saudi];

export const STYLE_OPTIONS: Style[] = [
  Style.Storytelling,
  Style.Mystery,
  Style.Horror,
];

// Map user-friendly roles to available Gemini pre-built voices.
export const VOICE_MAPPING: Record<VoiceRole, string> = {
  [VoiceRole.DeepMale]: 'Fenrir',
  [VoiceRole.YoungMan]: 'Puck',
  [VoiceRole.YoungWoman]: 'Kore',
  [VoiceRole.ChildBoy]: 'Puck', // Using adult voices as placeholders
  [VoiceRole.ChildGirl]: 'Kore', // Using adult voices as placeholders
  [VoiceRole.ElderlyMan]: 'Fenrir',
};

export const STYLE_PRESETS: Record<Style, { speakingRate?: number; pitchLevel?: number }> = {
  [Style.Storytelling]: {},
  [Style.Mystery]: { speakingRate: 0.95, pitchLevel: -3.5 },
  [Style.Horror]: { speakingRate: 0.9, pitchLevel: -5.0 },
};
