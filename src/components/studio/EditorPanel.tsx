import { Icon } from '../Icon';
import { formatDuration } from '../../lib/scriptParser';

interface EditorPanelProps {
  text: string;
  words: number;
  characters: number;
  estimatedSeconds: number;
  segments: number;
  speakers: number;
  saved: boolean;
  maxLength: number;
  onChange: (value: string) => void;
  onSample: (id: string) => void;
  onClear: () => void;
  onPaste: () => void;
  samples: Array<{ id: string; title: string }>;
}

export function EditorPanel({
  text,
  words,
  characters,
  estimatedSeconds,
  segments,
  speakers,
  saved,
  maxLength,
  onChange,
  onSample,
  onClear,
  onPaste,
  samples,
}: EditorPanelProps) {
  const ratio = Math.min(1, characters / maxLength);

  return (
    <section className="st-card st-card--editor" aria-label="محرّر النص">
      <header className="st-card-head">
        <div>
          <p className="st-eyebrow">الخطوة ١</p>
          <h2 className="st-title">النص</h2>
        </div>
        <div className="st-editor-actions">
          <button
            type="button"
            className="st-btn st-btn--ghost st-btn--sm"
            onClick={onPaste}
          >
            <Icon name="copy" size={15} /> لصق
          </button>
          <button
            type="button"
            className="st-btn st-btn--ghost st-btn--sm"
            onClick={onClear}
            disabled={!text.trim()}
          >
            <Icon name="trash" size={15} /> مسح
          </button>
        </div>
      </header>

      <div className="st-samples">
        <span className="st-samples-label">أمثلة جاهزة:</span>
        {samples.map((sample) => (
          <button
            key={sample.id}
            type="button"
            className="st-chip"
            onClick={() => onSample(sample.id)}
          >
            {sample.title}
          </button>
        ))}
      </div>

      <div className="st-textarea-wrap">
        <textarea
          className="st-textarea"
          value={text}
          dir="auto"
          spellCheck={false}
          placeholder={
            'الصق نصك هنا. اكتب اسم المتحدث ثم نقطتين لتغيير الصوت، مثال:\n\nالراوي: في قديم الزمان…\nسلمى: هل سمعت ذلك؟'
          }
          onChange={(event) => onChange(event.target.value)}
          maxLength={maxLength}
        />
        <div className="st-meter" aria-hidden="true">
          <span style={{ width: `${ratio * 100}%` }} />
        </div>
      </div>

      <footer className="st-editor-foot">
        <span className="st-stat">
          <Icon name="file" size={14} /> {words.toLocaleString('ar-EG')} كلمة
        </span>
        <span className="st-stat">
          <Icon name="quote" size={14} /> {characters.toLocaleString('ar-EG')}{' '}
          حرف
        </span>
        <span className="st-stat">
          <Icon name="clock" size={14} /> ~{formatDuration(estimatedSeconds)}
        </span>
        <span className="st-stat">
          <Icon name="mic" size={14} /> {segments} مقطع · {speakers} متحدث
        </span>
        <span className={`st-saved${saved ? ' is-saved' : ''}`}>
          {saved ? (
            <>
              <Icon name="check" size={13} /> محفوظ
            </>
          ) : (
            'جارٍ الحفظ…'
          )}
        </span>
      </footer>
    </section>
  );
}