import { MAX_EXPORT_LENGTH, ROLES, STYLES } from '../constants';
import { chunkText } from './scriptParser';
import {
  concatFloat32,
  encodeWavMono,
  peakNormalize,
  resampleWithPitch,
} from './wav';
import type { ExportProgress, StorySettings } from '../types';

const PIPER_VOICE = 'ar_JO-kareem-medium' as const;
const EXPORT_CHUNK_SIZE = 600;

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * The bundled Piper runtime asks for one ONNX thread per CPU core. Browsers
 * only allow multiple threads when the page is cross-origin isolated
 * (COOP/COEP), headers GitHub Pages cannot send. Running one thread keeps the
 * exporter working everywhere, at the cost of a slower first generation.
 */
function withSingleThreadedOrt<T>(task: () => Promise<T>): Promise<T> {
  const target = navigator as Navigator & { hardwareConcurrency?: number };
  let restore: (() => void) | null = null;

  try {
    const ownDescriptor = Object.getOwnPropertyDescriptor(
      target,
      'hardwareConcurrency',
    );
    Object.defineProperty(target, 'hardwareConcurrency', {
      configurable: true,
      enumerable: ownDescriptor?.enumerable ?? true,
      value: 1,
      writable: true,
    });
    restore = () => {
      try {
        if (ownDescriptor) {
          Object.defineProperty(target, 'hardwareConcurrency', ownDescriptor);
        } else {
          Reflect.deleteProperty(target, 'hardwareConcurrency');
        }
      } catch {
        // Ignore: the page is being torn down or the property is frozen.
      }
    };
  } catch {
    // If the property cannot be shadowed, the runtime will fall back to its
    // own detection and the friendly error below still applies.
  }

  return task().finally(() => {
    restore?.();
  });
}

function friendlyError(error: unknown): Error {
  const text = error instanceof Error ? error.message : String(error);

  if (/SharedArrayBuffer|shared memory|threads/iu.test(text)) {
    return new Error(
      'محرك الصوت المحلي يحتاج إلى متصفح حديث. جرّب Chrome أو Edge على الحاسوب، أو استخدم الاستماع المباشر.',
    );
  }

  if (/quota|storage|opfs|getDirectory/iu.test(text)) {
    return new Error(
      'لا توجد مساحة تخزين كافية لتنزيل محرك الصوت (نحو ٦٣ ميجابايت). أفرغ بعض المساحة ثم أعد المحاولة.',
    );
  }

  if (/fetch|network|Failed to fetch/iu.test(text)) {
    return new Error(
      'تعذّر تنزيل محرك الصوت. تحقق من اتصال الإنترنت ثم أعد المحاولة. الاستماع المباشر يعمل دون هذا التنزيل.',
    );
  }

  return error instanceof Error ? error : new Error(text);
}

export interface ExportStoryOptions {
  text: string;
  settings: StorySettings;
  onProgress: (progress: ExportProgress) => void;
  signal?: AbortSignal;
}

export async function exportStoryToWav({
  text,
  settings,
  onProgress,
  signal,
}: ExportStoryOptions): Promise<Blob> {
  const trimmed = text.trim();

  if (!trimmed) {
    throw new Error('لا يوجد نص لتصديره.');
  }

  if (trimmed.length > MAX_EXPORT_LENGTH) {
    throw new Error(
      `التصدير الصوتي متاح للنصوص حتى ${MAX_EXPORT_LENGTH.toLocaleString('ar-EG')} حرف. قسّم القصة ثم أعد المحاولة.`,
    );
  }

  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.getDirectory !== 'function'
  ) {
    throw new Error(
      'هذا المتصفح لا يدعم التخزين المحلي المطلوب لمحرك الصوت. استخدم الاستماع المباشر أو جرّب Chrome/Edge.',
    );
  }

  onProgress({
    phase: 'download',
    percent: 0,
    message: 'نفحص محرك الصوت المحلي…',
  });

  let tts: typeof import('@diffusionstudio/vits-web');
  try {
    tts = await import('@diffusionstudio/vits-web');
  } catch {
    throw new Error(
      'تعذّر تحميل محرك الصوت المحلي. تحقق من اتصال الإنترنت ثم أعد المحاولة.',
    );
  }

  throwIfAborted(signal);

  let stored: readonly string[] = [];
  try {
    stored = await tts.stored();
  } catch {
    stored = [];
  }

  if (!stored.includes(PIPER_VOICE)) {
    onProgress({
      phase: 'download',
      percent: 0,
      message: 'جارٍ تنزيل محرك الصوت للمرة الأولى (نحو ٦٣ ميجابايت)…',
    });

    try {
      await tts.download(PIPER_VOICE, (progress) => {
        const total = progress.total || 0;
        const percent =
          total > 0
            ? Math.min(99, Math.round((progress.loaded / total) * 100))
            : 0;
        onProgress({
          phase: 'download',
          percent,
          message:
            total > 0
              ? `تنزيل محرك الصوت… ${percent}%`
              : 'تنزيل محرك الصوت…',
        });
      });
    } catch (error) {
      throw friendlyError(error);
    }
  }

  throwIfAborted(signal);

  const chunks = chunkText(trimmed, EXPORT_CHUNK_SIZE)
    .map((chunk) => chunk.text.trim())
    .filter(Boolean);

  if (chunks.length === 0) {
    throw new Error('لا يوجد نص صالح لتصديره.');
  }

  const audioContext = new AudioContext();
  const rendered: Array<{ samples: Float32Array; sampleRate: number }> = [];

  try {
    await withSingleThreadedOrt(async () => {
      for (let index = 0; index < chunks.length; index += 1) {
        throwIfAborted(signal);

        onProgress({
          phase: 'synthesize',
          percent:
            3 + Math.round((index / Math.max(1, chunks.length)) * 82),
          message: `توليد الصوت… ${index + 1} من ${chunks.length}`,
        });

        let blob: Blob;
        try {
          blob = await tts.predict({
            text: chunks[index],
            voiceId: PIPER_VOICE,
          });
        } catch (error) {
          throw friendlyError(error);
        }

        const decoded = await audioContext.decodeAudioData(
          await blob.arrayBuffer(),
        );
        const samples = decoded.getChannelData(0);
        rendered.push({
          samples: new Float32Array(samples),
          sampleRate: decoded.sampleRate,
        });
      }
    });

    throwIfAborted(signal);

    onProgress({
      phase: 'process',
      percent: 88,
      message: 'معالجة الصوت وبناء ملف WAV…',
    });

    const sampleRate = rendered[0]?.sampleRate ?? 22050;
    const roleDefinition = ROLES[settings.role];
    const styleDefinition = STYLES[settings.style];

    // Resampling changes pitch and duration together. We soften the role
    // pitch so the exported narration keeps a natural pace.
    const roleRatio = 1 + (roleDefinition.pitch - 1) * 0.55;
    const styleRatio = 2 ** (
      (styleDefinition.pitch + settings.pitch) / 24
    );
    const ratio = clamp(roleRatio * styleRatio, 0.7, 1.4);

    const shifted = rendered.map((part) =>
      resampleWithPitch(part.samples, ratio),
    );
    const merged = concatFloat32(
      shifted,
      Math.round(sampleRate * 0.16),
      Math.round(sampleRate * 0.01),
    );
    const normalized = peakNormalize(merged, 0.92);
    const wav = encodeWavMono(normalized, sampleRate);

    onProgress({
      phase: 'done',
      percent: 100,
      message: 'الملف جاهز.',
    });

    return wav;
  } finally {
    try {
      await audioContext.close();
    } catch {
      // Ignore.
    }
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
