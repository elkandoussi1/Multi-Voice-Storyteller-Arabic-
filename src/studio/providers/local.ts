import type {
  Provider,
  SynthRequest,
  SynthResult,
  VoiceOption,
} from '../types';

type PiperModule = typeof import('@diffusionstudio/vits-web');

let piperPromise: Promise<PiperModule> | null = null;

async function loadPiper(): Promise<PiperModule> {
  if (!piperPromise) {
    piperPromise = import('@diffusionstudio/vits-web').catch((error) => {
      piperPromise = null;
      throw error;
    });
  }
  return piperPromise;
}

const FEMALE_HINTS =
  /(?:female|woman|girl|amy|emma|lina|nora|anna|maria|sara|sonia|jenny|natasha|cori|kristin|kathleen|alba|elsa|katja|petra|zofia|sofie|noora|colette|gadis|yasmin|hoaimy|nanami|sunhi|xiaoxiao|joana|adri)/iu;

function guessGenderFromName(name: string): 'male' | 'female' | 'neutral' {
  return FEMALE_HINTS.test(name) ? 'female' : 'neutral';
}

function friendlyError(error: unknown): Error {
  const text = error instanceof Error ? error.message : String(error);
  if (/SharedArrayBuffer|shared memory|threads/iu.test(text)) {
    return new Error(
      'محرك الصوت المحلي يحتاج متصفحًا حديثًا. جرّب Chrome أو Edge على الحاسوب.',
    );
  }
  if (/quota|storage|opfs/iu.test(text)) {
    return new Error(
      'لا توجد مساحة كافية لتنزيل محرك الصوت المحلي (نحو ٦٣ ميجابايت).',
    );
  }
  if (/fetch|network|Failed to fetch/iu.test(text)) {
    return new Error(
      'تعذّر تنزيل محرك الصوت المحلي. تحقق من الاتصال ثم أعد المحاولة.',
    );
  }
  return error instanceof Error ? error : new Error(text);
}

/**
 * The bundled Piper runtime asks for one ONNX thread per CPU core. Browsers
 * only allow multiple threads on cross-origin isolated pages, which GitHub
 * Pages cannot serve, so we pin the reported core count to one.
 */
function withSingleThreadedOrt<T>(task: () => Promise<T>): Promise<T> {
  const target = navigator as Navigator & { hardwareConcurrency?: number };
  let restore: (() => void) | null = null;
  try {
    const own = Object.getOwnPropertyDescriptor(target, 'hardwareConcurrency');
    Object.defineProperty(target, 'hardwareConcurrency', {
      configurable: true,
      enumerable: own?.enumerable ?? true,
      value: 1,
      writable: true,
    });
    restore = () => {
      try {
        if (own) Object.defineProperty(target, 'hardwareConcurrency', own);
        else Reflect.deleteProperty(target, 'hardwareConcurrency');
      } catch {
        // Ignore.
      }
    };
  } catch {
    // Keep going: the friendly error below still explains the failure.
  }
  return task().finally(() => restore?.());
}

export const localProvider: Provider = {
  info: {
    id: 'local',
    label: 'محرك محلي بدون إنترنت',
    shortLabel: 'محلي',
    description:
      'يعمل داخل جهازك دون أي مفتاح، لكنه يغطي صوتًا عربيًا واحدًا وجودته أقل من الأصوات العصبية.',
    requiresSetup: false,
    rank: 3,
  },

  async listVoices(): Promise<VoiceOption[]> {
    const piper = await loadPiper();
    const list = await piper.voices().catch(() => []);
    return list.map<VoiceOption>((voice) => ({
      id: voice.key,
      name: voice.name.replace(/-/gu, ' '),
      locale: voice.language.code.replace('_', '-'),
      gender: guessGenderFromName(voice.name),
      provider: 'local',
      tags: [voice.quality],
    }));
  },

  async synthesize(request: SynthRequest): Promise<SynthResult> {
    const piper = await loadPiper();
    const voiceId = request.voice.id as Parameters<typeof piper.predict>[0]['voiceId'];

    const stored = await piper.stored().catch(() => [] as readonly string[]);
    if (!stored.includes(voiceId)) {
      try {
        await piper.download(voiceId);
      } catch (error) {
        throw friendlyError(error);
      }
    }

    try {
      const blob = await withSingleThreadedOrt(() =>
        piper.predict({ text: request.text, voiceId }),
      );
      return { blob, mime: 'audio/wav' };
    } catch (error) {
      throw friendlyError(error);
    }
  },
};