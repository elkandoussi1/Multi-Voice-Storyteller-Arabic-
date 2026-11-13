import type { CSSProperties } from 'react';
import { CAST_COLORS } from '../constants';
import { formatDuration, toArabicDigits } from '../lib/scriptParser';
import type {
  CastMember,
  CurrentSpeechPosition,
  SpeechStatus,
} from '../types';
import { Icon } from './Icon';

interface PlayerCardProps {
  status: SpeechStatus;
  current: CurrentSpeechPosition | null;
  progress: number;
  speaker: CastMember | null;
  estimatedSeconds: number;
  storyLength: number;
  voiceAvailable: boolean;
  voiceCount: number;
  error: string | null;
  canShare: boolean;
  onToggle: () => void;
  onStop: () => void;
  onRestart: () => void;
  onExport: () => void;
  onCopy: () => void;
  onSave: () => void;
  onShare: () => void;
  onVoiceHelp: () => void;
}

function speakerStyle(speaker: CastMember | null): CSSProperties {
  const colorIndex = speaker?.colorIndex ?? 0;
  const color = CAST_COLORS[colorIndex % CAST_COLORS.length] ?? CAST_COLORS[0];
  return {
    '--speaker-color': color.hex,
    '--speaker-soft': color.soft,
  } as CSSProperties;
}

function statusLabel(status: SpeechStatus): string {
  switch (status) {
    case 'playing':
      return 'يقرأ الآن';
    case 'paused':
      return 'متوقف مؤقتًا';
    case 'error':
      return 'تعذّر التشغيل';
    default:
      return 'جاهز للاستماع';
  }
}

export function PlayerCard({
  status,
  current,
  progress,
  speaker,
  estimatedSeconds,
  storyLength,
  voiceAvailable,
  voiceCount,
  error,
  canShare,
  onToggle,
  onStop,
  onRestart,
  onExport,
  onCopy,
  onSave,
  onShare,
  onVoiceHelp,
}: PlayerCardProps) {
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';
  const isEmpty = storyLength === 0;
  const roundedProgress = Math.round(progress);

  return (
    <section
      className="panel player-panel"
      aria-labelledby="player-title"
      style={speakerStyle(speaker)}
    >
      <div className="panel-head player-head">
        <div>
          <p className="eyebrow">
            <Icon name="headphones" size={14} /> استوديو الاستماع
          </p>
          <h2 id="player-title" className="panel-title">
            شغّل الحكاية
          </h2>
        </div>
        <span className={`status-badge status-badge--${status}`}>
          <span className="status-dot" />
          {status === 'playing'
            ? 'يعمل'
            : status === 'paused'
              ? 'مؤقت'
              : status === 'error'
                ? 'خطأ'
                : 'جاهز'}
        </span>
      </div>

      <div className="player-main">
        <button
          type="button"
          className={`play-button ${isPlaying ? 'is-playing' : ''} ${
            isPaused ? 'is-paused' : ''
          }`}
          onClick={onToggle}
          disabled={isEmpty}
          aria-label={
            isPlaying
              ? 'إيقاف مؤقت'
              : isPaused
                ? 'متابعة الاستماع'
                : 'بدء الاستماع'
          }
        >
          <span className="play-button-glow" aria-hidden="true" />
          <Icon
            name={isPlaying ? 'pause' : 'play'}
            size={34}
            className="play-icon"
          />
        </button>

        <div className="player-now">
          <div className="player-status-line" aria-live="polite">
            <span className="player-status-label">{statusLabel(status)}</span>
            {speaker ? (
              <span className="player-speaker">
                <span className="player-speaker-dot" />
                {speaker.name}
              </span>
            ) : null}
          </div>

          <div className={`wave ${isPlaying ? 'is-active' : ''}`} aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
              <span
                key={bar}
                style={{ animationDelay: `${bar * 0.09}s` }}
              />
            ))}
          </div>

          <p className="player-excerpt">
            {current
              ? current.chunk.text
              : isEmpty
                ? 'اكتب قصتك أولًا، ثم اضغط زر التشغيل.'
                : 'اضغط زر التشغيل لتسمع قصتك بأصوات جهازك.'}
          </p>
        </div>
      </div>

      <div className="progress-wrap">
        <div
          className="progress-track"
          role="progressbar"
          aria-label="تقدّم القراءة"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={roundedProgress}
        >
          <span
            className="progress-fill"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
        <div className="progress-meta">
          <span>{toArabicDigits(roundedProgress)}%</span>
          <span>
            <Icon name="clock" size={12} /> نحو{' '}
            {formatDuration(estimatedSeconds)}
          </span>
        </div>
      </div>

      {error ? (
        <div className="player-error" role="alert">
          <Icon name="warning" size={17} />
          <span>{error}</span>
        </div>
      ) : null}

      {!voiceAvailable ? (
        <div className="player-warning">
          <Icon name="warning" size={17} />
          <div>
            <strong>لا يوجد صوت عربي على هذا الجهاز</strong>
            <p>
              قد ينطق المتصفح النص بصوت افتراضي غير عربي. أضف صوتًا عربيًا
              من إعدادات النظام، أو جرّب متصفحًا آخر.
            </p>
            <button
              type="button"
              className="inline-action inline-action--warn"
              onClick={onVoiceHelp}
            >
              <Icon name="info" size={15} /> طريقة إضافة صوت عربي
            </button>
          </div>
        </div>
      ) : (
        <p className="voice-ready">
          <Icon name="check" size={13} />{' '}
          {toArabicDigits(voiceCount)} صوت عربي جاهز على جهازك
        </p>
      )}

      <div className="player-actions">
        <button
          type="button"
          className="button button--gold player-export"
          onClick={onExport}
          disabled={isEmpty}
        >
          <Icon name="downloadCloud" size={18} />
          <span>تنزيل WAV</span>
          <span className="beta-badge">بيتا</span>
        </button>

        <div className="player-tools">
          <button
            type="button"
            className="icon-button icon-button--soft"
            onClick={onRestart}
            disabled={isEmpty}
            aria-label="الاستماع من البداية"
            title="من البداية"
          >
            <Icon name="restart" size={17} />
          </button>
          <button
            type="button"
            className="icon-button icon-button--soft"
            onClick={onStop}
            disabled={status === 'idle' && !current}
            aria-label="إيقاف"
            title="إيقاف"
          >
            <Icon name="stop" size={16} />
          </button>
          <button
            type="button"
            className="icon-button icon-button--soft"
            onClick={onCopy}
            disabled={isEmpty}
            aria-label="نسخ النص"
            title="نسخ النص"
          >
            <Icon name="copy" size={17} />
          </button>
          <button
            type="button"
            className="icon-button icon-button--soft"
            onClick={onSave}
            disabled={isEmpty}
            aria-label="حفظ النص"
            title="حفظ النص"
          >
            <Icon name="download" size={17} />
          </button>
          {canShare ? (
            <button
              type="button"
              className="icon-button icon-button--soft"
              onClick={onShare}
              disabled={isEmpty}
              aria-label="مشاركة النص"
              title="مشاركة"
            >
              <Icon name="share" size={17} />
            </button>
          ) : null}
        </div>
      </div>

      <p className="export-note">
        <Icon name="info" size={12} /> ملف WAV يُنشأ بصوت الراوي عبر محرك
        محلي يُنزّل مرة واحدة (نحو ٦٣ ميجابايت)، ثم يعمل دون إنترنت. أما
        الاستماع متعدد الأصوات فيعمل فورًا.
      </p>
    </section>
  );
}
