import { describe, expect, it } from 'vitest';
import {
  buildCast,
  chunkText,
  countWords,
  formatDuration,
  guessGender,
  normalizeSpeakerKey,
  parseStory,
  stripArabicDiacritics,
  toArabicDigits,
} from '../lib/scriptParser';

describe('parseStory', () => {
  it('splits explicit narrator and character lines', () => {
    const parsed = parseStory(
      [
        'الراوي: في قديم الزمان، عاشت فتاة اسمها سارة.',
        'سارة: هل تسمع ذلك الصوت؟',
        'الراوي: نظرت سارة إلى النافذة فلم تجد أحدًا.',
      ].join('\n'),
    );

    expect(parsed.segments.map((segment) => segment.kind)).toEqual([
      'narration',
      'dialogue',
      'narration',
    ]);
    expect(parsed.segments[1]?.speakerName).toBe('سارة');
    expect(parsed.speakers.map((speaker) => speaker.name)).toEqual([
      'الراوي',
      'سارة',
    ]);
    expect(parsed.speakers[1]?.lineCount).toBe(1);
  });

  it('attributes a quoted line to the character described before it', () => {
    const parsed = parseStory(
      'نظرت سارة إلى النافذة وقالت: «من هناك؟»',
    );

    expect(parsed.segments).toHaveLength(2);
    expect(parsed.segments[0]?.kind).toBe('narration');
    expect(parsed.segments[1]?.kind).toBe('dialogue');
    expect(parsed.segments[1]?.speakerName).toBe('سارة');
    expect(parsed.segments[1]?.text).toBe('من هناك؟');
  });

  it('cleans speech verbs from the speaker label', () => {
    const parsed = parseStory('قالت سارة: «سأعود قبل الغروب.»');

    expect(parsed.segments).toHaveLength(1);
    expect(parsed.segments[0]?.speakerName).toBe('سارة');
    expect(parsed.segments[0]?.text).toBe('سأعود قبل الغروب.');
  });

  it('handles a speech verb with an attached object pronoun', () => {
    const parsed = parseStory(
      'فأجابتها نجمة صغيرة: «أنا صديقتك الجديدة.»',
    );

    expect(parsed.segments[0]?.speakerName).toBe('نجمة صغيرة');
    expect(parsed.segments[0]?.kind).toBe('dialogue');
  });

  it('does not mistake a long narration clause for a speaker label', () => {
    const parsed = parseStory(
      'كان الحطاب يمشي في الغابة ثم توقف فجأة: كانت هناك نجمة ساقطة.',
    );

    expect(parsed.segments[0]?.speakerName).toBe('الراوي');
    expect(parsed.segments[0]?.kind).toBe('narration');
  });

  it('supports dash dialogue and anonymous characters', () => {
    const parsed = parseStory(
      ['- من أنت؟', '- أنا حارس البوابة.'].join('\n'),
    );

    expect(parsed.segments).toHaveLength(2);
    expect(parsed.segments.every((segment) => segment.kind === 'dialogue')).toBe(
      true,
    );
    expect(parsed.speakers.map((speaker) => speaker.name)).toContain(
      'شخصية ١',
    );
  });

  it('recognises narrator aliases', () => {
    const parsed = parseStory('الحكواتي: كان يا ما كان.\nالسارد: في سالف العصر.');

    expect(parsed.segments).toHaveLength(2);
    expect(parsed.segments[0]?.text).toContain('كان يا ما كان');
    expect(parsed.segments.every((segment) => segment.kind === 'narration')).toBe(
      true,
    );
  });

  it('returns an empty result for blank text', () => {
    const parsed = parseStory('   \n\n  ');

    expect(parsed.segments).toEqual([]);
    expect(parsed.speakers).toHaveLength(1);
    expect(parsed.speakers[0]?.lineCount).toBe(0);
  });
});

describe('buildCast', () => {
  const text = [
    'الراوي: بداية الحكاية.',
    'سارة: أنا هنا.',
    'الحطاب: وأنا أيضًا.',
    'طفل: هل نلعب؟',
    'الأم: تعال لتناول العشاء.',
  ].join('\n');

  it('assigns gendered roles from names', () => {
    const cast = buildCast(parseStory(text), 'deepMale');
    const roleOf = (name: string) =>
      cast.find((member) => member.name === name)?.role;

    expect(roleOf('سارة')).toBe('youngWoman');
    expect(roleOf('الحطاب')).toBe('youngMan');
    expect(roleOf('طفل')).toBe('childBoy');
    expect(['youngWoman', 'elderlyWoman', 'childGirl']).toContain(
      roleOf('الأم'),
    );
  });

  it('respects an explicit role override', () => {
    const parsed = parseStory(text);
    const sara = parsed.speakers.find((speaker) => speaker.name === 'سارة');
    expect(sara).toBeTruthy();

    const defaultCast = buildCast(parsed, 'deepMale');
    expect(
      defaultCast.find((member) => member.name === 'سارة')?.role,
    ).not.toBe('elderlyWoman');

    const overridden = buildCast(parsed, 'deepMale', {
      [sara!.key]: 'elderlyWoman',
    });
    expect(
      overridden.find((member) => member.name === 'سارة')?.role,
    ).toBe('elderlyWoman');
  });
});

describe('chunkText', () => {
  it('keeps offsets aligned with the original segment', () => {
    const text =
      'في قديم الزمان، عاشت فتاة اسمها سارة في قرية صغيرة. وكانت تحب أن تجلس قرب النهر كل مساء، وتستمع إلى حكايات العابرين. وحين كبرت، قررت أن تروي الحكايات بدورها.';
    const chunks = chunkText(text, 60);

    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.text).toBe(text.slice(chunk.start, chunk.end).trim());
      expect(chunk.text.length).toBeLessThanOrEqual(60);
      expect(chunk.end).toBeGreaterThan(chunk.start);
    }

    const compact = (value: string) => value.replace(/\s+/gu, '');
    expect(compact(chunks.map((chunk) => chunk.text).join(''))).toBe(
      compact(text),
    );
  });

  it('merges short sentences into one chunk', () => {
    const chunks = chunkText('جملة أولى. جملة ثانية. جملة ثالثة.', 170);

    expect(chunks).toHaveLength(1);
    expect(chunks[0]?.text).toContain('جملة ثالثة');
  });

  it('splits a very long sentence without spaces', () => {
    const text = 'ا'.repeat(240);
    const chunks = chunkText(text, 70);

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.text.length <= 70)).toBe(true);
  });

  it('returns nothing for empty text', () => {
    expect(chunkText('   ')).toEqual([]);
  });
});

describe('text helpers', () => {
  it('strips Arabic diacritics and tatweel', () => {
    expect(stripArabicDiacritics('مَرْحَبًا ــ يَا')).toBe('مرحبا يا');
  });

  it('normalises speaker keys consistently', () => {
    expect(normalizeSpeakerKey('  الرَّاوِي  ')).toBe('راوي');
    expect(normalizeSpeakerKey('سَارَة')).toBe('سارة');
    expect(normalizeSpeakerKey('ساره')).toBe('ساره');
  });

  it('guesses gender from names and markers', () => {
    expect(guessGender('سارة')).toBe('female');
    expect(guessGender('يوسف')).toBe('male');
    expect(guessGender('الأم')).toBe('female');
    expect(guessGender('الأب')).toBe('male');
    expect(guessGender('حمزة')).toBe('male');
    expect(guessGender('نجمة ساقطة')).toBe('female');
    expect(guessGender('شيء ما')).toBe('unknown');
  });

  it('counts words and formats durations', () => {
    expect(countWords('  واحدة اثنتان ثلاث  ')).toBe(3);
    expect(countWords('')).toBe(0);
    expect(formatDuration(0)).toBe('٠ ثانية');
    expect(formatDuration(65)).toBe('١ د ٥ ث');
    expect(formatDuration(120)).toBe('٢ دقيقة');
  });

  it('converts digits to Arabic-Indic numerals', () => {
    expect(toArabicDigits('2026')).toBe('٢٠٢٦');
    expect(toArabicDigits(42)).toBe('٤٢');
  });
});
