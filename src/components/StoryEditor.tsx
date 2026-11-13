import { useId } from 'react';
import {
  MAX_STORY_LENGTH,
  SAMPLE_STORIES,
} from '../constants';
import {
  countWords,
  formatDuration,
  toArabicDigits,
} from '../lib/scriptParser';
import { Icon } from './Icon';

interface StoryEditorProps {
  story: string;
  saved: boolean;
  onChange: (value: string) => void;
  onLoadSample: (id: string) => void;
  onClear: () => void;
}

export function StoryEditor({
  story,
  saved,
  onChange,
  onLoadSample,
  onClear,
}: StoryEditorProps) {
  const textareaId = useId();
  const words = countWords(story);
  const characters = story.length;
  const estimate = formatDuration((words / 150) * 60);

  return (
    <section className="panel story-panel" aria-labelledby={`${textareaId}-title`}>
      <div className="panel-head">
        <div>
          <p className="eyebrow">
            <Icon name="file" size={14} /> الخطوة الأولى
          </p>
          <h2 id={`${textareaId}-title`} className="panel-title">
            نصّ القصة
          </h2>
        </div>
        <div className="save-state" title="يُحفظ النص تلقائيًا داخل جهازك">
          <Icon name={saved ? 'check' : 'clock'} size={14} />
          <span>{saved ? 'محفوظ محليًا' : 'جارٍ الحفظ…'}</span>
        </div>
      </div>

      <div className="editor-samples" aria-label="أمثلة جاهزة">
        <span className="samples-label">
          <Icon name="sparkles" size={14} /> جرّب مثالًا:
        </span>
        {SAMPLE_STORIES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            className="chip-button"
            onClick={() => onLoadSample(sample.id)}
            title={sample.subtitle}
          >
            {sample.title}
          </button>
        ))}
        <button
          type="button"
          className="chip-button chip-button--danger"
          onClick={onClear}
        >
          <Icon name="trash" size={14} /> مسح
        </button>
      </div>

      <label htmlFor={textareaId} className="sr-only">
        نص القصة
      </label>
      <textarea
        id={textareaId}
        className="story-textarea"
        value={story}
        dir="rtl"
        rows={10}
        maxLength={MAX_STORY_LENGTH}
        onChange={(event) => onChange(event.target.value)}
        placeholder={
          'اكتب قصتك هنا…\n\nمثال:\nالراوي: في قديم الزمان…\nسارة: هل تسمع ذلك الصوت؟\nالراوي: ثم أضاءت السماء فجأة.'
        }
        spellCheck
      />

      <div className="editor-foot">
        <div className="editor-stats">
          <span>
            <strong>{toArabicDigits(words)}</strong> كلمة
          </span>
          <span className="stat-dot" aria-hidden="true" />
          <span>
            <strong>{toArabicDigits(characters)}</strong> حرف
          </span>
          <span className="stat-dot" aria-hidden="true" />
          <span>
            <Icon name="clock" size={13} /> نحو {estimate}
          </span>
        </div>
        <span className="editor-limit">
          الحد الأقصى {toArabicDigits(MAX_STORY_LENGTH)} حرف
        </span>
      </div>

      <div className="editor-tip">
        <span className="tip-icon">
          <Icon name="wand" size={18} />
        </span>
        <div>
          <strong>كيف تجعل كل شخصية تتحدث بصوت مختلف؟</strong>
          <p>
            اكتب اسم الشخصية ثم نقطتين، مثل <code>سارة:</code> أو ضع
            الحوار بين علامتي تنصيص <code>«…»</code>. سيتعرّف التطبيق على
            الأدوار ويوزّع الأصوات تلقائيًا.
          </p>
        </div>
      </div>
    </section>
  );
}
