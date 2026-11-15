import type {
  Credentials,
  Gender,
  Provider,
  SynthRequest,
  SynthResult,
  VoiceOption,
} from '../types';
import { buildSsml, DEFAULT_OUTPUT_FORMAT } from './ssml';
import { friendlyVoiceName } from './edge';

interface AzureVoiceJson {
  ShortName?: string;
  Gender?: string;
  Locale?: string;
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

function endpoint(credentials: Credentials): string {
  const region = credentials.azureRegion.trim().toLowerCase();
  if (!credentials.azureKey.trim() || !region) {
    throw new Error(
      'أضف مفتاح Azure Speech والمنطقة في الإعدادات لتشغيل هذه الأصوات.',
    );
  }
  return `https://${region}.tts.speech.microsoft.com/cognitiveservices`;
}

export function describeAzureError(status: number, body: string): string {
  if (status === 401 || status === 403) {
    return 'مفتاح Azure غير صحيح أو منتهٍ. تحقق من المفتاح والمنطقة في الإعدادات.';
  }
  if (status === 429) {
    return 'تجاوزت حصة Azure المجانية لهذه الدقيقة. انتظر قليلًا ثم أعد المحاولة.';
  }
  if (status === 400) {
    return `رفض Azure الطلب: ${body.slice(0, 200)}`;
  }
  return `تعذّر توليد الصوت (HTTP ${status}): ${body.slice(0, 200)}`;
}

export const azureProvider: Provider = {
  info: {
    id: 'azure',
    label: 'Azure AI Speech',
    shortLabel: 'Azure',
    description:
      'نفس أصوات Edge الرسمية عبر واجهة Microsoft الرسمية. الطبقة المجانية تمنح نحو ٥٠٠ ألف حرف شهريًا.',
    requiresSetup: true,
    rank: 1,
  },

  async listVoices(credentials: Credentials): Promise<VoiceOption[]> {
    const response = await fetch(`${endpoint(credentials)}/voices/list`, {
      headers: {
        'Ocp-Apim-Subscription-Key': credentials.azureKey.trim(),
      },
    });

    if (!response.ok) {
      throw new Error(
        describeAzureError(response.status, await response.text()),
      );
    }

    const raw = (await response.json()) as AzureVoiceJson[];
    return raw
      .filter(
        (entry): entry is AzureVoiceJson & { ShortName: string } =>
          typeof entry.ShortName === 'string',
      )
      .map<VoiceOption>((entry) => ({
        id: entry.ShortName,
        name: friendlyVoiceName(entry.ShortName),
        locale: entry.Locale ?? entry.ShortName.slice(0, 5),
        gender: toGender(entry.Gender),
        provider: 'azure',
        styles: entry.StyleList?.filter((style) => style !== 'general'),
        tags: [
          ...(entry.VoiceTag?.ContentCategories ?? []),
          ...(entry.VoiceTag?.VoicePersonalities ?? []),
        ].slice(0, 3),
      }));
  },

  async synthesize(
    request: SynthRequest,
    credentials: Credentials,
  ): Promise<SynthResult> {
    const ssml = buildSsml({
      text: request.text,
      voice: request.voice.id,
      locale: request.voice.locale,
      rate: request.rate,
      pitch: request.pitch,
      volume: request.volume,
      style: request.style,
    });

    const response = await fetch(`${endpoint(credentials)}/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': credentials.azureKey.trim(),
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': DEFAULT_OUTPUT_FORMAT,
      },
      signal: request.signal,
      body: ssml,
    });

    if (!response.ok) {
      throw new Error(
        describeAzureError(response.status, await response.text()),
      );
    }

    return {
      blob: await response.blob(),
      mime: response.headers.get('content-type') || 'audio/mpeg',
    };
  },
};