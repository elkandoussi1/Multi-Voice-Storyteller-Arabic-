export function encodeWavMono(
  samples: Float32Array,
  sampleRate: number,
): Blob {
  const bytesPerSample = 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');

  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, 16, true);

  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let index = 0; index < samples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index]));
    view.setInt16(
      offset,
      sample < 0 ? sample * 0x8000 : sample * 0x7fff,
      true,
    );
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function concatFloat32(
  buffers: Float32Array[],
  gapSamples = 0,
  fadeSamples = 32,
): Float32Array {
  const gap = Math.max(0, Math.floor(gapSamples));
  const fade = Math.max(0, Math.min(512, Math.floor(fadeSamples)));
  const total =
    buffers.reduce((sum, buffer) => sum + buffer.length, 0) +
    Math.max(0, buffers.length - 1) * gap;

  const output = new Float32Array(total);
  let offset = 0;

  for (let index = 0; index < buffers.length; index += 1) {
    const source = new Float32Array(buffers[index]);

    if (fade > 0 && source.length > fade * 2) {
      for (let i = 0; i < fade; i += 1) {
        const factor = i / fade;
        source[i] *= factor;
        source[source.length - 1 - i] *= factor;
      }
    }

    output.set(source, offset);
    offset += source.length;

    if (index < buffers.length - 1) {
      offset += gap;
    }
  }

  return output;
}

export function resampleWithPitch(
  input: Float32Array,
  ratio: number,
): Float32Array {
  if (!Number.isFinite(ratio) || ratio <= 0 || Math.abs(ratio - 1) < 0.001) {
    return new Float32Array(input);
  }

  const outputLength = Math.max(1, Math.floor(input.length / ratio));
  const output = new Float32Array(outputLength);
  const lastIndex = input.length - 1;

  for (let index = 0; index < outputLength; index += 1) {
    const sourceIndex = index * ratio;
    const lower = Math.floor(sourceIndex);
    const upper = Math.min(lastIndex, lower + 1);
    const fraction = sourceIndex - lower;
    output[index] = input[lower] * (1 - fraction) + input[upper] * fraction;
  }

  return output;
}

export function peakNormalize(
  samples: Float32Array,
  target = 0.92,
): Float32Array {
  let peak = 0;
  for (let index = 0; index < samples.length; index += 1) {
    peak = Math.max(peak, Math.abs(samples[index]));
  }
  if (peak <= 0 || peak <= target) return samples;

  const factor = target / peak;
  const output = new Float32Array(samples.length);
  for (let index = 0; index < samples.length; index += 1) {
    output[index] = samples[index] * factor;
  }
  return output;
}

function writeAscii(view: DataView, offset: number, value: string): void {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
}
