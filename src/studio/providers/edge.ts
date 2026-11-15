import { normalizeRelayUrl } from '../credentials';
import type {
  Credentials,
  Gender,
  Provider,
  SynthRequest,
  SynthResult,
  VoiceOption,
} from '../types';

interface EdgeVoiceJson {
  ShortName?: string;
  Gender?: string;
  Locale?: string;
  FriendlyName?: string;
  StyleList?: string[];
  VoiceTag?: {
    ContentCategories?: string[];
    VoicePersonalities?: string[];
  };
}

function toGender(value: string | undefined): Gender {
  if (value === 'Male') return 'male';
  if (value === 'Female') return 'female';
  return 'neutral';
}

/** Strips the locale prefix and the «Neural» suffix for a friendlier label. */
export function friendlyVoiceName(shortName: string): string {
  const withoutLocale = shortName.replace(/^[a-z]{2,3}-[A-Z]{2}-/u, '');
  return withoutLocale.replace(/Neural$/u, '');
}

function relayBase(credentials: Credentials): string {
  const url = normalizeRelayUrl(credentials.edgeRelayUrl);
  if (!url) {
    throw new Error(
      'لم يُربط خادم الأصوات بعد. افتح «الإعدادات» وأضف رابط Relay المجاني لتشغيل الأصوات العصبية.',
    );
  }
  return url;
}

async function readError(response: Response): Promise<string> {
  const text = await response.text().catch(() => '');
  try {
    const parsed = JSON.parse(text) as { error?: string; message?: string };
    return parsed.error || parsed.message || text.slice(0, 240);
  } catch {
    return text.slice(0, 240) || `HTTP ${response.status}`;
  }
}

export const edgeProvider: Provider = {
  info: {
    id: 'edge',
    label: 'أصوات Neural المجانية (Edge)',
    shortLabel: 'أصوات مجانية',
    description:
      'أكثر من ٣٠٠ صوت عصبي بأكثر من ٧٠ لغة و١٦ لهجة عربية، عبر Relay مجاني تستضيفه مرة واحدة.',
    requiresSetup: true,
    rank: 0,
  },

  async listVoices(credentials: Credentials): Promise<VoiceOption[]> {
    const base = relayBase(credentials);
    const response = await fetch(`${base}/voices`, {
      headers: { accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(
        `تعذّر جلب قائمة الأصوات: ${await readError(response)}`,
      );
    }

    const payload: unknown = await response.json();
    const raw: EdgeVoiceJson[] = Array.isArray(payload)
      ? (payload as EdgeVoiceJson[])
      : Array.isArray((payload as { voices?: unknown }).voices)
        ? ((payload as { voices: EdgeVoiceJson[] }).voices)
        : [];

    const voices = raw
      .filter((entry): entry is Required<Pick<EdgeVoiceJson, 'ShortName'>> &
        EdgeVoiceJson => typeof entry.ShortName === 'string')
      .map<VoiceOption>((entry) => {
        const shortName = entry.ShortName as string;
        const tags = [
          ...(entry.VoiceTag?.ContentCategories ?? []),
          ...(entry.VoiceTag?.VoicePersonalities ?? []),
        ].filter(Boolean);
        return {
          id: shortName,
          name: friendlyVoiceName(shortName),
          locale: entry.Locale ?? shortName.slice(0, 5),
          gender: toGender(entry.Gender),
          provider: 'edge',
          styles: entry.StyleList?.filter((style) => style !== 'general'),
          tags: tags.slice(0, 3),
        };
      });

    if (voices.length === 0) {
      throw new Error(
        'أعاد Relay قائمة أصوات فارغة. تأكد من أن Worker يعمل ثم أعد المحاولة.',
      );
    }

    return voices;
  },

  async synthesize(
    request: SynthRequest,
    credentials: Credentials,
  ): Promise<SynthResult> {
    const base = relayBase(credentials);
    const response = await fetch(`${base}/tts`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: request.signal,
      body: JSON.stringify({
        text: request.text,
        voice: request.voice.id,
        locale: request.voice.locale,
        rate: request.rate,
        pitch: request.pitch,
        volume: request.volume,
        style: request.style,
      }),
    });

    if (!response.ok) {
      throw new Error(await readError(response));
    }

    const mime = response.headers.get('content-type') || 'audio/mpeg';
    if (mime.includes('application/json')) {
      throw new Error(await readError(response));
    }

    return { blob: await response.blob(), mime };
  },
};