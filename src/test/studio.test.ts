import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildSsml, escapeXml } from '../studio/providers/ssml';
import { toJson, toSrt, toTranscript, toVtt } from '../studio/srt';
import {
  groupByLocale,
  pickVoiceForGender,
  sortVoices,
  STATIC_EDGE_VOICES,
  voiceKey,
} from '../studio/voices';
import { DELIVERY_PRESETS, presetById } from '../studio/presets';
import {
  isProviderReady,
  maskSecret,
  normalizeRelayUrl,
} from '../studio/credentials';
import { loadProject, saveProject } from '../studio/projects';
import { sampleTextFor, textLooksArabic } from '../studio/sampleText';
import type { Cue, Credentials, VoiceOption } from '../studio/types';

function voice(
  provider: VoiceOption['provider'],
  id: string,
  locale: string,
  gender: VoiceOption['gender'],
  name = id,
): VoiceOption {
  return { provider, id, locale, gender, name };
}

const CUES: Cue[] = [
  { index: 1, start: 0, end: 2.5, text: 'في قديم الزمان', speaker: 'الراوي' },
  { index: 2, start: 62.25, end: 3661.5, text: 'هل سمعت؟', speaker: 'سلمى' },
];

describe('buildSsml', () => {
  const base = {
    voice: 'ar-EG-SalmaNeural',
    locale: 'ar-EG',
    rate: 1,
    pitch: 0,
    volume: 1,
    style: null,
  };

  it('escapes markup so pasted text cannot break the document', () => {
    const ssml = buildSsml({
      ...base,
      text: 'a < b & "c" > d\'e',
    });

    expect(ssml).toContain('a &lt; b &amp; &quot;c&quot; &gt; d&apos;e');
    expect(ssml).not.toContain('< b');
  });

  it('turns the rate multiplier into a relative prosody value', () => {
    const ssml = buildSsml({ ...base, text: 'مرحبا', rate: 1.2 });
    expect(ssml).toContain('rate="+20%"');
  });

  it('keeps the natural reading at neutral prosody', () => {
    const ssml = buildSsml({ ...base, text: 'مرحبا' });
    expect(ssml).toContain('rate="+0%"');
    expect(ssml).toContain('pitch="+0%"');
    expect(ssml).toContain('volume="+0%"');
  });

  it('wraps the text in express-as only when a style is requested', () => {
    const styled = buildSsml({ ...base, text: 'مرحبا', style: 'cheerful' });
    expect(styled).toContain('<mstts:express-as style="cheerful"');
    expect(styled).toContain('styledegree="1.4"');

    const plain = buildSsml({ ...base, text: 'مرحبا', style: 'general' });
    expect(plain).not.toContain('express-as');
  });

  it('strips control characters that the service rejects', () => {
    const ssml = buildSsml({ ...base, text: 'بداية\u0000نهاية' });
    expect(ssml).toContain('بداية نهاية');
  });
});

describe('escapeXml', () => {
  it('escapes every XML metacharacter', () => {
    expect(escapeXml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&apos;');
  });
});

describe('cue sheets', () => {
  it('writes SRT with comma separators and speaker names', () => {
    const srt = toSrt(CUES);

    expect(srt).toContain('1\n00:00:00,000 --> 00:00:02,500');
    expect(srt).toContain('الراوي: في قديم الزمان');
    expect(srt).toContain('00:01:02,250 --> 01:01:01,500');
    expect(srt.endsWith('\n')).toBe(true);
  });

  it('writes WebVTT with a header and dot separators', () => {
    const vtt = toVtt(CUES);

    expect(vtt.startsWith('WEBVTT\n\n')).toBe(true);
    expect(vtt).toContain('00:00:00.000 --> 00:00:02.500');
    expect(vtt).not.toContain(',000');
  });

  it('writes a plain transcript without timings', () => {
    const text = toTranscript(CUES);

    expect(text).toBe('الراوي: في قديم الزمان\n\nسلمى: هل سمعت؟');
    expect(text).not.toMatch(/\d\d:\d\d/);
  });

  it('writes rounded JSON cues for editors', () => {
    const rows = JSON.parse(toJson(CUES)) as Array<Record<string, unknown>>;

    expect(rows).toHaveLength(2);
    expect(rows[1].start).toBe(62.25);
    expect(rows[1].speaker).toBe('سلمى');
  });
});

describe('voice catalogue', () => {
  it('keys voices by provider so Edge and Azure ids do not collide', () => {
    expect(voiceKey(voice('edge', 'ar-EG-SalmaNeural', 'ar-EG', 'female'))).toBe(
      'edge:ar-EG-SalmaNeural',
    );
    expect(voiceKey(voice('azure', 'ar-EG-SalmaNeural', 'ar-EG', 'female'))).toBe(
      'azure:ar-EG-SalmaNeural',
    );
  });

  it('sorts Arabic locales before world languages, female first', () => {
    const sorted = sortVoices([
      voice('edge', 'en-US-AriaNeural', 'en-US', 'female'),
      voice('edge', 'ar-SA-HamedNeural', 'ar-SA', 'male'),
      voice('edge', 'ar-EG-SalmaNeural', 'ar-EG', 'female'),
      voice('edge', 'ar-EG-ShakirNeural', 'ar-EG', 'male'),
    ]);

    expect(sorted.map((item) => item.id)).toEqual([
      'ar-EG-SalmaNeural',
      'ar-EG-ShakirNeural',
      'ar-SA-HamedNeural',
      'en-US-AriaNeural',
    ]);
  });

  it('groups voices by locale with Arabic groups first', () => {
    const groups = groupByLocale([
      voice('edge', 'en-US-AriaNeural', 'en-US', 'female'),
      voice('edge', 'ar-EG-SalmaNeural', 'ar-EG', 'female'),
      voice('edge', 'ar-EG-ShakirNeural', 'ar-EG', 'male'),
    ]);

    expect(groups.map((group) => group.locale)).toEqual(['ar-EG', 'en-US']);
    expect(groups[0].voices).toHaveLength(2);
    expect(groups[0].meta.arabic).toBe(true);
    expect(groups[1].meta.arabic).toBe(false);
  });

  it('picks an Arabic voice for Arabic text and a world voice otherwise', () => {
    const pool = [
      voice('edge', 'ar-EG-SalmaNeural', 'ar-EG', 'female'),
      voice('edge', 'en-US-GuyNeural', 'en-US', 'male'),
    ];

    expect(pickVoiceForGender(pool, 'male', true)?.id).toBe('ar-EG-SalmaNeural');
    expect(pickVoiceForGender(pool, 'male', false)?.id).toBe('en-US-GuyNeural');
  });

  it('falls back to a neutral voice when the gender is unavailable', () => {
    const pool = [voice('local', 'ar_JO-kareem-medium', 'ar-JO', 'neutral')];
    expect(pickVoiceForGender(pool, 'female', true)?.id).toBe(
      'ar_JO-kareem-medium',
    );
    expect(pickVoiceForGender([], 'female', true)).toBeNull();
  });

  it('ships a curated Edge catalogue with 16 Arabic locales', () => {
    const arabic = new Set(
      STATIC_EDGE_VOICES.filter((item) => item.locale.startsWith('ar')).map(
        (item) => item.locale,
      ),
    );

    expect(arabic.size).toBeGreaterThanOrEqual(16);
    expect(STATIC_EDGE_VOICES.length).toBeGreaterThan(100);
  });
});

describe('delivery presets', () => {
  it('returns the neutral preset for an unknown id', () => {
    expect(presetById('nope')).toBe(DELIVERY_PRESETS[0]);
    expect(presetById(null).id).toBe('neutral');
  });

  it('gives every preset a unique id and a style name', () => {
    const ids = new Set(DELIVERY_PRESETS.map((preset) => preset.id));
    expect(ids.size).toBe(DELIVERY_PRESETS.length);
    for (const preset of DELIVERY_PRESETS) {
      expect(preset.ssmlStyle.length).toBeGreaterThan(0);
      expect(preset.rateMul).toBeGreaterThan(0.5);
    }
  });
});

describe('credentials', () => {
  const empty: Credentials = {
    edgeRelayUrl: '',
    azureKey: '',
    azureRegion: 'westeurope',
    elevenLabsKey: '',
  };

  it('normalises a pasted relay host into an https URL', () => {
    expect(normalizeRelayUrl(' voiceover.you.workers.dev/ ')).toBe(
      'https://voiceover.you.workers.dev',
    );
    expect(normalizeRelayUrl('http://localhost:8787')).toBe(
      'http://localhost:8787',
    );
    expect(normalizeRelayUrl('   ')).toBe('');
  });

  it('knows which providers still need setup', () => {
    expect(isProviderReady('edge', empty)).toBe(false);
    expect(isProviderReady('azure', empty)).toBe(false);
    expect(isProviderReady('elevenlabs', empty)).toBe(false);
    expect(isProviderReady('local', empty)).toBe(true);

    const ready: Credentials = {
      edgeRelayUrl: 'https://relay.example.workers.dev',
      azureKey: 'abc',
      azureRegion: 'westeurope',
      elevenLabsKey: 'xyz',
    };
    expect(isProviderReady('edge', ready)).toBe(true);
    expect(isProviderReady('azure', ready)).toBe(true);
    expect(isProviderReady('elevenlabs', ready)).toBe(true);
  });

  it('masks a saved key without exposing its middle', () => {
    expect(maskSecret('')).toBe('');
    expect(maskSecret('short')).toBe('••••');
    expect(maskSecret('sk-1234567890abcdef')).toBe('sk-1…cdef');
  });
});

describe('project persistence', () => {
  const store = new Map<string, string>();

  beforeEach(() => {
    store.clear();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the fallback text when nothing was saved', () => {
    const project = loadProject('نص تجريبي');
    expect(project.text).toBe('نص تجريبي');
    expect(project.settings.provider).toBe('edge');
    expect(project.cast).toEqual({});
  });

  it('round-trips text, settings and cast', () => {
    const project = loadProject('نص أولي');
    project.text = 'الراوي: مرحبًا';
    project.settings = {
      ...project.settings,
      provider: 'azure',
      defaultVoiceId: 'ar-EG-ShakirNeural',
      rate: 1.15,
      pitch: -4,
      styleId: 'dramatic',
    };
    project.cast['سلمى'] = {
      voiceId: 'ar-EG-SalmaNeural',
      provider: 'azure',
      rate: 0.9,
      pitch: null,
      styleId: 'suspense',
    };
    saveProject(project);

    const loaded = loadProject('نص احتياطي');
    expect(loaded.text).toBe('الراوي: مرحبًا');
    expect(loaded.settings.provider).toBe('azure');
    expect(loaded.settings.defaultVoiceId).toBe('ar-EG-ShakirNeural');
    expect(loaded.settings.rate).toBeCloseTo(1.15);
    expect(loaded.settings.styleId).toBe('dramatic');
    expect(loaded.cast['سلمى']).toEqual({
      voiceId: 'ar-EG-SalmaNeural',
      provider: 'azure',
      rate: 0.9,
      pitch: null,
      styleId: 'suspense',
    });
  });

  it('repairs out-of-range values instead of rejecting the project', () => {
    store.set(
      'voiceover:project:v1',
      JSON.stringify({
        text: 'نص',
        settings: { rate: 9, pitch: -400, volume: 3, provider: 'bogus' },
        cast: { x: { voiceId: 'v', provider: 'bogus', rate: 9 } },
      }),
    );

    const loaded = loadProject('احتياطي');
    expect(loaded.settings.rate).toBe(2);
    expect(loaded.settings.pitch).toBe(-50);
    expect(loaded.settings.volume).toBe(1);
    expect(loaded.settings.provider).toBe('edge');
    expect(loaded.cast.x.provider).toBe('edge');
    expect(loaded.cast.x.rate).toBe(2);
  });

  it('survives corrupt JSON', () => {
    store.set('voiceover:project:v1', '{not json');
    expect(loadProject('سليم').text).toBe('سليم');
  });
});

describe('sample previews', () => {
  it('writes a preview line in the voice language', () => {
    expect(sampleTextFor('ar-EG')).toContain('مرحبًا');
    expect(sampleTextFor('en-US')).toContain('Hello');
    expect(sampleTextFor('ja-JP')).toContain('こんにちは');
  });

  it('falls back to English for an unknown locale', () => {
    expect(sampleTextFor('xx-YY')).toContain('Hello');
  });

  it('detects Arabic text for default voice selection', () => {
    expect(textLooksArabic('الراوي: في قديم الزمان')).toBe(true);
    expect(textLooksArabic('Once upon a time')).toBe(false);
    expect(textLooksArabic('')).toBe(true);
    expect(textLooksArabic('اكتب Hello world')).toBe(false);
  });
});
