import {
  ACCENTS,
  DEFAULT_SETTINGS,
  MAX_STORY_LENGTH,
  ROLES,
  STORAGE_KEY_CAST,
  STORAGE_KEY_SETTINGS,
  STORAGE_KEY_STORY,
  STYLES,
} from '../constants';
import type {
  AccentId,
  StorySettings,
  StyleId,
  VoiceRole,
} from '../types';

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode or a full quota: the app still works without persistence.
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRole(value: unknown): value is VoiceRole {
  return typeof value === 'string' && value in ROLES;
}

function isAccent(value: unknown): value is AccentId {
  return typeof value === 'string' && value in ACCENTS;
}

function isStyle(value: unknown): value is StyleId {
  return typeof value === 'string' && value in STYLES;
}

function clampNumber(value: unknown, fallback: number, min: number, max: number) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function loadSettings(): StorySettings {
  const raw = safeGet(STORAGE_KEY_SETTINGS);
  if (!raw) return { ...DEFAULT_SETTINGS };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...DEFAULT_SETTINGS };

    return {
      role: isRole(parsed.role) ? parsed.role : DEFAULT_SETTINGS.role,
      accent: isAccent(parsed.accent)
        ? parsed.accent
        : DEFAULT_SETTINGS.accent,
      style: isStyle(parsed.style) ? parsed.style : DEFAULT_SETTINGS.style,
      rate: clampNumber(parsed.rate, DEFAULT_SETTINGS.rate, 0.6, 1.5),
      pitch: clampNumber(parsed.pitch, DEFAULT_SETTINGS.pitch, -6, 6),
      volume: clampNumber(parsed.volume, DEFAULT_SETTINGS.volume, 0.2, 1),
      multiVoice:
        typeof parsed.multiVoice === 'boolean'
          ? parsed.multiVoice
          : DEFAULT_SETTINGS.multiVoice,
      autoScroll:
        typeof parsed.autoScroll === 'boolean'
          ? parsed.autoScroll
          : DEFAULT_SETTINGS.autoScroll,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: StorySettings): void {
  safeSet(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
}

export function loadStory(fallback: string): string {
  const raw = safeGet(STORAGE_KEY_STORY);
  if (raw === null) return fallback;
  return raw.slice(0, MAX_STORY_LENGTH);
}

export function saveStory(story: string): void {
  safeSet(STORAGE_KEY_STORY, story.slice(0, MAX_STORY_LENGTH));
}

export function loadCastOverrides(): Partial<Record<string, VoiceRole>> {
  const raw = safeGet(STORAGE_KEY_CAST);
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return {};

    const overrides: Partial<Record<string, VoiceRole>> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (key && isRole(value)) {
        overrides[key] = value;
      }
    }
    return overrides;
  } catch {
    return {};
  }
}

export function saveCastOverrides(
  overrides: Partial<Record<string, VoiceRole>>,
): void {
  safeSet(STORAGE_KEY_CAST, JSON.stringify(overrides));
}

export function clearStoredData(): void {
  safeRemove(STORAGE_KEY_STORY);
  safeRemove(STORAGE_KEY_SETTINGS);
  safeRemove(STORAGE_KEY_CAST);
}
