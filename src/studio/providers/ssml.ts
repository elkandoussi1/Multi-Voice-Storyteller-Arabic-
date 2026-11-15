export interface SsmlOptions {
  text: string;
  voice: string;
  locale: string;
  /** 1 = natural speed. */
  rate: number;
  /** -50 … +50 percent. */
  pitch: number;
  /** 0 … 1, where 1 is the provider's normal level. */
  volume: number;
  /** Azure/Edge style preset such as «cheerful», or null. */
  style: string | null;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/gu, '&amp;')
    .replace(/</gu, '&lt;')
    .replace(/>/gu, '&gt;')
    .replace(/"/gu, '&quot;')
    .replace(/'/gu, '&apos;');
}

function signedPercent(value: number): string {
  const rounded = Math.round(value);
  return `${rounded >= 0 ? '+' : ''}${rounded}%`;
}

/** Prosody values are relative, which keeps every voice at its natural volume. */
export function buildSsml({
  text,
  voice,
  locale,
  rate,
  pitch,
  volume,
  style,
}: SsmlOptions): string {
  const safeText = escapeXml(text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/gu, ' '));
  const rateAttr = signedPercent((rate - 1) * 100);
  const pitchAttr = signedPercent(pitch);
  const volumeAttr = signedPercent((Math.min(1, Math.max(0, volume)) - 1) * 100);

  const inner = `<prosody rate="${rateAttr}" pitch="${pitchAttr}" volume="${volumeAttr}">${safeText}</prosody>`;
  const styled =
    style && style !== 'general'
      ? `<mstts:express-as style="${escapeXml(style)}" styledegree="1.4">${inner}</mstts:express-as>`
      : inner;

  return [
    '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis"',
    ' xmlns:mstts="https://www.w3.org/2001/mstts"',
    ` xml:lang="${escapeXml(locale)}">`,
    `<voice name="${escapeXml(voice)}">${styled}</voice>`,
    '</speak>',
  ].join('');
}

export const DEFAULT_OUTPUT_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';