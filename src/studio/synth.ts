import { chunkText } from '../lib/scriptParser';
import type { StorySegment } from '../types';
import { assembleTake, type AssemblyResult, type RawPiece } from './audio';
import { presetById } from './presets';
import { getProvider } from './providers';
import { voiceKey } from './voices';
import type {
  CastSlot,
  Credentials,
  StudioSettings,
  VoiceOption,
} from './types';

/** Long enough for natural prosody, short enough for every provider. */
const CHUNK_LENGTH = 900;

export interface GenerateOptions {
  segments: StorySegment[];
  cast: Record<string, CastSlot>;
  /** Every voice loaded from every connected provider, keyed by id. */
  voicesById: Map<string, VoiceOption>;
  settings: StudioSettings;
  credentials: Credentials;
  signal: AbortSignal;
  onProgress: (progress: {
    done: number;
    total: number;
    message: string;
    phase: 'preparing' | 'synthesising' | 'assembling';
  }) => void;
}

function resolveSlot(
  segment: StorySegment,
  cast: Record<string, CastSlot>,
  settings: StudioSettings,
): CastSlot {
  const slot = cast[segment.speakerKey];
  if (slot) return slot;
  return {
    voiceId: settings.defaultVoiceId,
    provider: settings.provider,
    rate: null,
    pitch: null,
    styleId: null,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function retryable(error: unknown): boolean {
  if (error instanceof DOMException && error.name === 'AbortError') return false;
  const text = error instanceof Error ? error.message : String(error);
  return /fetch|network|timeout|HTTP 5|502|503|504|try again/iu.test(text);
}

async function sleep(ms: number, signal: AbortSignal): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    }
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export async function generateTake(options: GenerateOptions): Promise<AssemblyResult> {
  const { segments, cast, voicesById, settings, credentials, signal, onProgress } =
    options;

  const usable = segments.filter((segment) => segment.text.trim().length > 0);
  if (usable.length === 0) {
    throw new Error('لا يوجد نص لتوليده. اكتب النص أولًا.');
  }

  onProgress({
    done: 0,
    total: usable.length,
    message: 'نجهّز المقاطع…',
    phase: 'preparing',
  });

  type Job = {
    segment: StorySegment;
    slot: CastSlot;
    voice: VoiceOption;
    text: string;
    gapAfterMs: number;
  };

  const jobs: Job[] = [];

  for (const segment of usable) {
    const slot = resolveSlot(segment, cast, settings);
    const voice = voicesById.get(
      voiceKey({ provider: slot.provider, id: slot.voiceId }),
    );
    if (!voice) {
      throw new Error(
        `الصوت المختار لـ«${segment.speakerName}» غير متاح. اختر صوتًا آخر من قائمة الأصوات.`,
      );
    }

    const chunks = chunkText(segment.text, CHUNK_LENGTH)
      .map((chunk) => chunk.text.trim())
      .filter(Boolean);

    chunks.forEach((text, index) => {
      jobs.push({
        segment,
        slot,
        voice,
        text,
        gapAfterMs:
          index === chunks.length - 1
            ? settings.segmentGapMs
            : settings.chunkGapMs,
      });
    });
  }

  const raw: RawPiece[] = [];
  let done = 0;

  for (const job of jobs) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');

    const provider = getProvider(job.slot.provider);
    const preset = presetById(job.slot.styleId ?? settings.styleId);
    const rate = clamp(
      (job.slot.rate ?? settings.rate) * preset.rateMul,
      0.5,
      2,
    );
    const pitch = clamp(
      (job.slot.pitch ?? settings.pitch) + preset.pitchDelta,
      -50,
      50,
    );
    const style =
      job.voice.styles && job.voice.styles.includes(preset.ssmlStyle)
        ? preset.ssmlStyle
        : null;

    onProgress({
      done,
      total: jobs.length,
      message: `نولّد الصوت… ${done + 1} من ${jobs.length}`,
      phase: 'synthesising',
    });

    let attempt = 0;
    let result: Awaited<ReturnType<typeof provider.synthesize>> | null = null;

    while (attempt < 3 && !result) {
      attempt += 1;
      try {
        result = await provider.synthesize(
          {
            text: job.text,
            voice: job.voice,
            rate,
            pitch,
            volume: settings.volume,
            style,
            signal,
          },
          credentials,
        );
      } catch (error) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        if (attempt >= 3 || !retryable(error)) throw error;
        await sleep(600 * attempt, signal);
      }
    }

    if (!result) {
      throw new Error('تعذّر توليد الصوت. أعد المحاولة.');
    }

    raw.push({
      segmentId: job.segment.id,
      speakerKey: job.segment.speakerKey,
      speakerName: job.segment.speakerName,
      voiceId: job.voice.id,
      provider: job.voice.provider,
      text: job.segment.text,
      blob: result.blob,
      gapAfterMs: job.gapAfterMs,
    });

    done += 1;
  }

  onProgress({
    done: jobs.length,
    total: jobs.length,
    message: 'نجمع المقاطع ونحسّن الصوت…',
    phase: 'assembling',
  });

  const assembled = await assembleTake(raw, (fraction) => {
    onProgress({
      done: jobs.length,
      total: jobs.length,
      message: `نجمع المقاطع… ${Math.round(fraction * 100)}%`,
      phase: 'assembling',
    });
  });

  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');

  return assembled;
}

export function estimateCharacters(segments: StorySegment[]): number {
  return segments.reduce((total, segment) => total + segment.text.trim().length, 0);
}