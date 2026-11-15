import type { Cue } from './types';

function pad(value: number, size = 2): string {
  return String(Math.max(0, Math.floor(value))).padStart(size, '0');
}

function stamp(seconds: number, separator: ',' | '.'): string {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const millis = Math.round((safe - Math.floor(safe)) * 1000);
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}${separator}${pad(millis, 3)}`;
}

function cueLine(cue: Cue): string {
  const speaker = cue.speaker.trim();
  return speaker ? `${speaker}: ${cue.text.trim()}` : cue.text.trim();
}

export function toSrt(cues: Cue[]): string {
  return cues
    .map(
      (cue, index) =>
        `${index + 1}\n${stamp(cue.start, ',')} --> ${stamp(cue.end, ',')}\n${cueLine(cue)}`,
    )
    .join('\n\n')
    .concat('\n');
}

export function toVtt(cues: Cue[]): string {
  const body = cues
    .map(
      (cue, index) =>
        `${index + 1}\n${stamp(cue.start, '.')} --> ${stamp(cue.end, '.')}\n${cueLine(cue)}`,
    )
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

export function toTranscript(cues: Cue[]): string {
  return cues.map((cue) => cueLine(cue)).join('\n\n');
}

export function toJson(cues: Cue[]): string {
  return JSON.stringify(
    cues.map((cue) => ({
      index: cue.index,
      start: Number(cue.start.toFixed(3)),
      end: Number(cue.end.toFixed(3)),
      speaker: cue.speaker,
      text: cue.text,
    })),
    null,
    2,
  );
}