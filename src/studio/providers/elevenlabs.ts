import type {
  Credentials,
  Provider,
  SynthRequest,
  SynthResult,
  VoiceOption,
} from '../types';

const API = 'https://api.elevenlabs.io/v1';

interface ElevenVoiceJson {
  voice_id?: string;
  name?: string;
  category?: string;
  labels?: Record<string, string>;
  preview_url?: string;
}

interface ElevenErrorJson {
  detail?: { message?: string; status?: string } | string;
}

function apiKey(credentials: Credentials): string {
  const key = credentials.elevenLabsKey.trim();
  if (!key) {
    throw new Error('أضف مفتاح ElevenLabs في الإعدادات لتشغيل هذه الأصوات.');
  }
  return key;
}

async function readError(response: Response): Promise<string> {
  const text = await response.text().catch(() => '');
  try {
    const parsed = JSON.parse(text) as ElevenErrorJson;
    const detail = parsed.detail;
    if (typeof detail === 'string') return detail;
    if (detail?.message) return detail.message;
  } catch {
    // Fall through to the raw body.
  }
  if (response.status === 401) {
    return 'مفتاح ElevenLabs غير صحيح. تحقق منه في الإعدادات.';
  }
  if (response.status === 429) {
    return 'تجاوزت حصة ElevenLabs الحالية. انتظر قليلًا أو راجع خطتك.';
  }
  return text.slice(0, 240) || `HTTP ${response.status}`;
}

/** Maps the studio preset to ElevenLabs' style/stability sliders. */
function voiceSettings(style: string | null): Record<string, number | boolean> {
  const presets: Record<string, { stability: number; style: number }> = {
    neutral: { stability: 0.5, style: 0.2 },
    warm: { stability: 0.45, style: 0.4 },
    dramatic: { stability: 0.55, style: 0.55 },
    suspense: { stability: 0.6, style: 0.5 },
    cheerful: { stability: 0.3, style: 0.75 },
    news: { stability: 0.7, style: 0.1 },
    whisper: { stability: 0.65, style: 0.45 },
    sad: { stability: 0.55, style: 0.45 },
  };
  const preset = presets[style ?? 'neutral'] ?? presets.neutral;

  return {
    stability: preset.stability,
    similarity_boost: 0.8,
    style: preset.style,
    use_speaker_boost: true,
  };
}

export const elevenLabsProvider: Provider = {
  info: {
    id: 'elevenlabs',
    label: 'ElevenLabs',
    shortLabel: 'ElevenLabs',
    description:
      'أعلى واقعية واستنساخ صوتي. يتطلب مفتاحك الخاص، والحصة المجانية محدودة.',
    requiresSetup: true,
    rank: 2,
  },

  async listVoices(credentials: Credentials): Promise<VoiceOption[]> {
    const response = await fetch(`${API}/voices`, {
      headers: { 'xi-api-key': apiKey(credentials) },
    });

    if (!response.ok) {
      throw new Error(await readError(response));
    }

    const payload = (await response.json()) as { voices?: ElevenVoiceJson[] };
    return (payload.voices ?? [])
      .filter(
        (entry): entry is ElevenVoiceJson & { voice_id: string } =>
          typeof entry.voice_id === 'string',
      )
      .map<VoiceOption>((entry) => ({
        id: entry.voice_id,
        name: entry.name || entry.voice_id,
        locale: 'multi',
        gender:
          entry.labels?.gender === 'female'
            ? 'female'
            : entry.labels?.gender === 'male'
              ? 'male'
              : 'neutral',
        provider: 'elevenlabs',
        premium: entry.category !== 'premade',
        tags: [entry.labels?.accent, entry.labels?.description].filter(
          (value): value is string => Boolean(value),
        ),
      }));
  },

  async synthesize(
    request: SynthRequest,
    credentials: Credentials,
  ): Promise<SynthResult> {
    const speed = Math.min(1.2, Math.max(0.7, request.rate));

    const response = await fetch(
      `${API}/text-to-speech/${encodeURIComponent(request.voice.id)}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey(credentials),
          'content-type': 'application/json',
          accept: 'audio/mpeg',
        },
        signal: request.signal,
        body: JSON.stringify({
          text: request.text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            ...voiceSettings(request.style),
            speed,
          },
        }),
      },
    );

    if (!response.ok) {
      throw new Error(await readError(response));
    }

    return { blob: await response.blob(), mime: 'audio/mpeg' };
  },
};