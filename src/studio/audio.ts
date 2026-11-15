import { encodeWavMono, peakNormalize } from '../lib/wav';
import type { Cue, GeneratedPiece, ProviderId } from './types';

/** 24 kHz keeps neural voice files small without audible loss for speech. */
export const OUTPUT_SAMPLE_RATE = 24_000;

export interface RawPiece {
  segmentId: string;
  speakerKey: string;
  speakerName: string;
  voiceId: string;
  provider: ProviderId;
  /** Full segment text, used for the cue sheet rather than the chunk. */
  text: string;
  blob: Blob;
  gapAfterMs: number;
}

export interface AssemblyResult {
  blob: Blob;
  duration: number;
  pieces: GeneratedPiece[];
  cues: Cue[];
}

const FADE_IN = 0.004;
const FADE_OUT = 0.012;

function decode(context: AudioContext, blob: Blob): Promise<AudioBuffer> {
  return blob
    .arrayBuffer()
    .then((data) => context.decodeAudioData(data));
}

/**
 * Decodes every provider chunk, lays them on one timeline with controlled
 * pauses, then renders a single normalised WAV. Using an OfflineAudioContext
 * lets the browser resample 44.1 kHz and 24 kHz sources into one file.
 */
export async function assembleTake(
  raw: RawPiece[],
  onProgress?: (fraction: number) => void,
): Promise<AssemblyResult> {
  if (raw.length === 0) {
    throw new Error('لا يوجد صوت لتجميعه.');
  }

  const decoder = new AudioContext();
  let decoded: AudioBuffer[] = [];

  try {
    for (let index = 0; index < raw.length; index += 1) {
      decoded.push(await decode(decoder, raw[index].blob));
      onProgress?.((index + 1) / raw.length);
    }
  } finally {
    await decoder.close().catch(() => undefined);
  }

  const pieces: GeneratedPiece[] = [];
  const cues: Cue[] = [];
  let cursor = 0;

  for (let index = 0; index < raw.length; index += 1) {
    const item = raw[index];
    const duration = decoded[index].duration;
    pieces.push({
      segmentId: item.segmentId,
      speakerKey: item.speakerKey,
      speakerName: item.speakerName,
      voiceId: item.voiceId,
      provider: item.provider,
      start: cursor,
      end: cursor + duration,
      text: item.text,
    });
    cursor += duration + item.gapAfterMs / 1000;
  }

  const lastEnd = pieces.length > 0 ? pieces[pieces.length - 1].end : 0;
  const totalSamples = Math.max(
    1,
    Math.ceil((lastEnd + 0.15) * OUTPUT_SAMPLE_RATE),
  );

  const renderer = new OfflineAudioContext(1, totalSamples, OUTPUT_SAMPLE_RATE);
  let offset = 0;

  for (let index = 0; index < decoded.length; index += 1) {
    const buffer = decoded[index];
    const source = renderer.createBufferSource();
    source.buffer = buffer;

    const gain = renderer.createGain();
    const startAt = offset;
    const endAt = offset + buffer.duration;
    const fadeIn = Math.min(FADE_IN, buffer.duration / 4);
    const fadeOut = Math.min(FADE_OUT, buffer.duration / 4);

    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(1, startAt + fadeIn);
    gain.gain.setValueAtTime(1, Math.max(startAt + fadeIn, endAt - fadeOut));
    gain.gain.linearRampToValueAtTime(0, endAt);

    source.connect(gain).connect(renderer.destination);
    source.start(startAt);
    offset = endAt + raw[index].gapAfterMs / 1000;
  }

  onProgress?.(1);
  const rendered = await renderer.startRendering();
  decoded = [];

  const samples = peakNormalize(rendered.getChannelData(0), 0.95);
  const blob = encodeWavMono(samples, OUTPUT_SAMPLE_RATE);

  // One cue per segment: chunks of the same segment merge into a single line.
  const bySegment = new Map<string, GeneratedPiece[]>();
  for (const piece of pieces) {
    const list = bySegment.get(piece.segmentId);
    if (list) list.push(piece);
    else bySegment.set(piece.segmentId, [piece]);
  }

  let index = 1;
  for (const list of bySegment.values()) {
    const first = list[0];
    const last = list[list.length - 1];
    cues.push({
      index,
      start: first.start,
      end: last.end,
      text: first.text,
      speaker: first.speakerName,
    });
    index += 1;
  }

  return { blob, duration: samples.length / OUTPUT_SAMPLE_RATE, pieces, cues };
}

export function formatClock(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const minutes = Math.floor(safe / 60);
  const rest = Math.floor(safe % 60);
  const tenths = Math.floor((safe % 1) * 10);
  return `${minutes}:${String(rest).padStart(2, '0')}.${tenths}`;
}