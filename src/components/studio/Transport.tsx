import { Icon } from '../Icon';
import { formatClock } from '../../studio/audio';
import type { GenerationState, Take } from '../../studio/types';
import type { PlayerApi } from '../../studio/usePlayer';

interface TransportProps {
  state: GenerationState;
  take: Take | null;
  player: PlayerApi;
  canGenerate: boolean;
  estimatedChars: number;
  notice: string | null;
  onGenerate: () => void;
  onCancel: () => void;
  onDownload: (kind: 'wav' | 'srt' | 'vtt' | 'txt') => void;
}

const PHASE_LABEL: Record<GenerationState['phase'], string> = {
  idle: '',
  preparing: 'تجهيز',
  synthesising: 'توليد',
  assembling: 'مونتاج',
  done: 'جاهز',
  error: 'خطأ',
  cancelled: 'أُلغي',
};

export function Transport({
  state,
  take,
  player,
  canGenerate,
  estimatedChars,
  notice,
  onGenerate,
  onCancel,
  onDownload,
}: TransportProps) {
  const busy =
    state.phase === 'preparing' ||
    state.phase === 'synthesising' ||
    state.phase === 'assembling';

  const progress = Math.round(state.progress * 100);
  const duration = take?.duration ?? player.duration;

  return (
    <section className="st-transport" aria-label="التوليد والاستماع">
      {busy ? (
        <div className="st-progress-card" role="status" aria-live="polite">
          <div className="st-progress-top">
            <span className="st-progress-phase">{PHASE_LABEL[state.phase]}</span>
            <span className="st-progress-msg">{state.message}</span>
            <span className="st-progress-pct">{progress}%</span>
            <button
              type="button"
              className="st-btn st-btn--ghost st-btn--sm"
              onClick={onCancel}
            >
              إلغاء
            </button>
          </div>
          <div className="st-progress-track">
            <span style={{ width: `${progress}%` }} />
          </div>
          <p className="st-progress-sub">
            المقطع {state.done} من {state.total}
          </p>
        </div>
      ) : (
        <>
          {take ? (
            <div className="st-player">
              <button
                type="button"
                className="st-play"
                onClick={player.toggle}
                aria-label={player.playing ? 'إيقاف مؤقت' : 'تشغيل التعليق'}
              >
                <Icon name={player.playing ? 'pause' : 'play'} size={22} />
              </button>

              <div className="st-player-track">
                <input
                  className="st-timeline"
                  type="range"
                  min={0}
                  max={Math.max(0.1, duration)}
                  step={0.02}
                  value={Math.min(player.time, duration || 0)}
                  onChange={(event) => player.seek(Number(event.target.value))}
                  aria-label="موضع التشغيل"
                  style={{
                    backgroundSize: `${
                      duration > 0 ? (player.time / duration) * 100 : 0
                    }% 100%`,
                  }}
                />
                <div className="st-player-meta">
                  <span>{formatClock(player.time)}</span>
                  <span>{formatClock(duration)}</span>
                </div>
              </div>

              <div className="st-downloads">
                <button
                  type="button"
                  className="st-btn st-btn--primary st-btn--sm"
                  onClick={() => onDownload('wav')}
                >
                  <Icon name="download" size={16} /> WAV
                </button>
                <button
                  type="button"
                  className="st-btn st-btn--ghost st-btn--sm"
                  onClick={() => onDownload('srt')}
                >
                  SRT
                </button>
                <button
                  type="button"
                  className="st-btn st-btn--ghost st-btn--sm"
                  onClick={() => onDownload('vtt')}
                >
                  VTT
                </button>
                <button
                  type="button"
                  className="st-btn st-btn--ghost st-btn--sm"
                  onClick={() => onDownload('txt')}
                >
                  <Icon name="file" size={15} /> النص
                </button>
              </div>
            </div>
          ) : (
            <div className="st-player st-player--empty">
              <p>
                {notice ??
                  'اضبط الأصوات ثم اضغط «ولّد التعليق الصوتي». ستسمع النتيجة هنا وتنزّلها بملف واحد.'}
              </p>
            </div>
          )}

          <div className="st-generate">
            <button
              type="button"
              className="st-btn st-btn--generate"
              onClick={onGenerate}
              disabled={!canGenerate}
            >
              <Icon name="sparkles" size={20} />
              {take ? 'أعد التوليد' : 'ولّد التعليق الصوتي'}
            </button>
            <span className="st-generate-meta">
              {estimatedChars.toLocaleString('ar-EG')} حرف ·{' '}
              {take ? `نسخة ${new Date(take.createdAt).toLocaleTimeString('ar-EG')}` : 'توليد كامل'}
            </span>
          </div>

          {state.phase === 'error' && state.error ? (
            <p className="st-error" role="alert">
              <Icon name="warning" size={15} /> {state.error}
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}