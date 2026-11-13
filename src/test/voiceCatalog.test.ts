import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../constants';
import {
  arabicVoices,
  buildRoleProfiles,
  exactAccentVoices,
  guessVoiceGender,
  isArabicVoice,
  profileForRole,
  selectVoiceForRole,
  voiceAvailability,
  voiceShortName,
} from '../lib/voiceCatalog';
import type { StorySettings } from '../types';

function voice(
  name: string,
  lang: string,
  localService = true,
): SpeechSynthesisVoice {
  return {
    name,
    lang,
    localService,
    voiceURI: `${name}:${lang}`,
    default: false,
  } as SpeechSynthesisVoice;
}

const hoda = voice('Microsoft Hoda Online (Natural) - Arabic (Egypt)', 'ar-EG', false);
const naayf = voice('Microsoft Naayf - Arabic (Saudi Arabia)', 'ar-SA');
const salma = voice('Salma', 'ar-EG');
const english = voice('Microsoft Zira', 'en-US');

const voices = [hoda, naayf, salma, english];

const settings: StorySettings = {
  ...DEFAULT_SETTINGS,
  role: 'deepMale',
  accent: 'msa',
  style: 'storytelling',
};

describe('voice catalogue', () => {
  it('filters Arabic voices', () => {
    expect(arabicVoices(voices)).toHaveLength(3);
    expect(isArabicVoice(english)).toBe(false);
    expect(arabicVoices(voices).every((item) => item.lang.startsWith('ar'))).toBe(
      true,
    );
  });

  it('finds exact accents', () => {
    expect(exactAccentVoices(voices, 'egyptian')).toHaveLength(2);
    expect(exactAccentVoices(voices, 'saudi')).toHaveLength(1);
    expect(exactAccentVoices(voices, 'msa')).toHaveLength(0);
  });

  it('reports availability for the chosen accent', () => {
    const egyptian = voiceAvailability(voices, 'egyptian');
    expect(egyptian).toMatchObject({
      exact: 2,
      arabic: 3,
      hasExact: true,
      hasArabic: true,
    });

    const iraqi = voiceAvailability([english], 'iraqi');
    expect(iraqi.hasExact).toBe(false);
    expect(iraqi.hasArabic).toBe(false);
  });

  it('guesses voice gender from common voice names', () => {
    expect(guessVoiceGender(hoda)).toBe('female');
    expect(guessVoiceGender(salma)).toBe('female');
    expect(guessVoiceGender(naayf)).toBe('male');
    expect(guessVoiceGender(voice('Voice 3', 'ar'))).toBe('unknown');
  });

  it('prefers a voice matching the role gender', () => {
    const femaleVoice = selectVoiceForRole(voices, 'youngWoman', 'msa');
    expect(femaleVoice).toBeTruthy();
    expect(guessVoiceGender(femaleVoice!)).toBe('female');

    const maleVoice = selectVoiceForRole(voices, 'deepMale', 'saudi');
    expect(maleVoice?.name).toContain('Naayf');
  });

  it('returns null when no Arabic voice is installed', () => {
    expect(selectVoiceForRole([english], 'youngMan', 'msa')).toBeNull();
  });

  it('assigns distinct voices to different roles when possible', () => {
    const profiles = buildRoleProfiles({
      voices: [naayf, voice('Hamza', 'ar-JO')],
      settings,
      roles: ['deepMale', 'youngMan'],
    });

    const first = profiles.get('deepMale');
    const second = profiles.get('youngMan');
    expect(first?.voiceURI).toBeTruthy();
    expect(second?.voiceURI).toBeTruthy();
    expect(first?.voiceURI).not.toBe(second?.voiceURI);
  });

  it('builds a profile for every role, even without voices', () => {
    const profiles = buildRoleProfiles({
      voices: [],
      settings,
      roles: ['deepMale', 'childGirl', 'elderlyWoman'],
    });

    expect(profiles.size).toBe(3);
    for (const profile of profiles.values()) {
      expect(profile.voice).toBeNull();
      expect(profile.lang).toBe('ar');
      expect(profile.rate).toBeGreaterThanOrEqual(0.5);
      expect(profile.rate).toBeLessThanOrEqual(2);
      expect(profile.pitch).toBeGreaterThanOrEqual(0.3);
      expect(profile.pitch).toBeLessThanOrEqual(2);
    }
  });

  it('clamps pacing changes to the browser limits', () => {
    const fast: StorySettings = {
      ...settings,
      rate: 1.5,
      pitch: 6,
      style: 'comedy',
    };
    const profile = profileForRole('childGirl', fast, salma);

    expect(profile.rate).toBeLessThanOrEqual(2);
    expect(profile.pitch).toBeLessThanOrEqual(2);
    expect(profile.voice).toBe(salma);
  });

  it('shortens verbose system voice names', () => {
    expect(voiceShortName(hoda)).toBe('Hoda Online (Natural)');
    expect(voiceShortName(naayf)).toBe('Naayf');
  });
});
