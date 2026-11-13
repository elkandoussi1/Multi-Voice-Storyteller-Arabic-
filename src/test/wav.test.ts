import { describe, expect, it } from 'vitest';
import {
  concatFloat32,
  encodeWavMono,
  peakNormalize,
  resampleWithPitch,
} from '../lib/wav';

function readAscii(buffer: ArrayBuffer, offset: number, length: number): string {
  return String.fromCharCode(
    ...new Uint8Array(buffer, offset, length),
  );
}

describe('encodeWavMono', () => {
  it('writes a valid 16-bit mono RIFF header', async () => {
    const samples = new Float32Array([0, 0.5, -0.5, 1, -1]);
    const blob = encodeWavMono(samples, 22050);
    const buffer = await blob.arrayBuffer();
    const view = new DataView(buffer);

    expect(blob.type).toBe('audio/wav');
    expect(buffer.byteLength).toBe(44 + samples.length * 2);
    expect(readAscii(buffer, 0, 4)).toBe('RIFF');
    expect(readAscii(buffer, 8, 4)).toBe('WAVE');
    expect(readAscii(buffer, 12, 4)).toBe('fmt ');
    expect(readAscii(buffer, 36, 4)).toBe('data');
    expect(view.getUint16(20, true)).toBe(1);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(22050);
    expect(view.getUint32(28, true)).toBe(22050 * 2);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(samples.length * 2);
    expect(view.getInt16(44, true)).toBe(0);
    expect(view.getInt16(46, true)).toBeGreaterThan(16000);
    expect(view.getInt16(48, true)).toBeLessThan(-16000);
  });

  it('clamps samples outside the -1..1 range', async () => {
    const blob = encodeWavMono(new Float32Array([3, -3]), 8000);
    const view = new DataView(await blob.arrayBuffer());

    expect(view.getInt16(44, true)).toBe(32767);
    expect(view.getInt16(46, true)).toBe(-32768);
  });
});

describe('concatFloat32', () => {
  it('joins buffers and inserts a gap of silence', () => {
    const merged = concatFloat32(
      [new Float32Array([1, 1]), new Float32Array([2, 2])],
      3,
      0,
    );

    expect(merged).toHaveLength(7);
    expect(Array.from(merged)).toEqual([1, 1, 0, 0, 0, 2, 2]);
  });

  it('returns an empty buffer when there is nothing to join', () => {
    expect(concatFloat32([])).toHaveLength(0);
  });
});

describe('resampleWithPitch', () => {
  it('shrinks the buffer when the ratio is above one', () => {
    const source = new Float32Array([0, 1, 0, -1]);
    const output = resampleWithPitch(source, 2);

    expect(output).toHaveLength(2);
    expect(output[0]).toBeCloseTo(0, 5);
    expect(output[1]).toBeCloseTo(0, 5);
  });

  it('copies the input when the ratio is one', () => {
    const source = new Float32Array([0.1, 0.2, 0.3]);
    const output = resampleWithPitch(source, 1);

    expect(Array.from(output)).toEqual(
      Array.from(source).map((value) => Math.fround(value)),
    );
    expect(output).not.toBe(source);
  });
});

describe('peakNormalize', () => {
  it('brings the loudest peak to the target level', () => {
    const normalized = peakNormalize(new Float32Array([1.2, -0.6]), 0.9);

    expect(Math.max(...normalized)).toBeCloseTo(0.9, 5);
    expect(Math.min(...normalized)).toBeCloseTo(-0.45, 5);
  });

  it('leaves quiet buffers untouched', () => {
    const source = new Float32Array([0.2, -0.1]);
    expect(peakNormalize(source, 0.92)).toBe(source);
  });
});
