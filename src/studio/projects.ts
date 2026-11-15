import type { CastSlot, StudioProject, StudioSettings } from './types';

const KEY = 'voiceover:project:v1';

export const DEFAULT_SETTINGS: StudioSettings = {
  provider: 'edge',
  defaultVoiceId: '',
  rate: 1,
  pitch: 0,
  volume: 1,
  styleId: 'warm',
  segmentGapMs: 420,
  chunkGapMs: 90,
};

export const EMPTY_CAST: Record<string, CastSlot> = {};

export function createProject(text = ''): StudioProject {
  return {
    id: 'current',
    name: 'مشروعي',
    text,
    settings: { ...DEFAULT_SETTINGS },
    cast: {},
    updatedAt: Date.now(),
  };
}

function clamp(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function readString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

export function loadProject(fallbackText: string): StudioProject {
  const base = createProject(fallbackText);

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return base;
  }
  if (!raw) return base;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return base;
    const record = parsed as Record<string, unknown>;
    const settingsRaw = (record.settings ?? {}) as Record<string, unknown>;
    const castRaw = (record.cast ?? {}) as Record<string, unknown>;

    const cast: Record<string, CastSlot> = {};
    for (const [key, value] of Object.entries(castRaw)) {
      if (typeof value !== 'object' || value === null) continue;
      const slot = value as Record<string, unknown>;
      if (typeof slot.voiceId !== 'string' || !slot.voiceId) continue;
      cast[key] = {
        voiceId: slot.voiceId,
        provider:
          slot.provider === 'azure' ||
          slot.provider === 'elevenlabs' ||
          slot.provider === 'local' ||
          slot.provider === 'edge'
            ? slot.provider
            : 'edge',
        rate:
          typeof slot.rate === 'number' && Number.isFinite(slot.rate)
            ? clamp(slot.rate, 1, 0.5, 2)
            : null,
        pitch:
          typeof slot.pitch === 'number' && Number.isFinite(slot.pitch)
            ? clamp(slot.pitch, 0, -50, 50)
            : null,
        styleId: typeof slot.styleId === 'string' ? slot.styleId : null,
      };
    }

    return {
      id: 'current',
      name: readString(record.name, base.name).slice(0, 80),
      text: readString(record.text, fallbackText),
      settings: {
        provider:
          settingsRaw.provider === 'azure' ||
          settingsRaw.provider === 'elevenlabs' ||
          settingsRaw.provider === 'local'
            ? settingsRaw.provider
            : 'edge',
        defaultVoiceId: readString(settingsRaw.defaultVoiceId, ''),
        rate: clamp(settingsRaw.rate, 1, 0.5, 2),
        pitch: clamp(settingsRaw.pitch, 0, -50, 50),
        volume: clamp(settingsRaw.volume, 1, 0, 1),
        styleId: readString(settingsRaw.styleId, DEFAULT_SETTINGS.styleId),
        segmentGapMs: clamp(settingsRaw.segmentGapMs, 420, 0, 2000),
        chunkGapMs: clamp(settingsRaw.chunkGapMs, 90, 0, 800),
      },
      cast,
      updatedAt: Date.now(),
    };
  } catch {
    return base;
  }
}

export function saveProject(project: StudioProject): void {
  try {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ ...project, updatedAt: Date.now() }),
    );
  } catch {
    // A full quota should never block generation.
  }
}

export function resetProject(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Ignore.
  }
}