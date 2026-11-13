import type { CSSProperties } from 'react';
import { CAST_COLORS } from '../constants';
import { toArabicDigits } from '../lib/scriptParser';
import type {
  CastMember,
  CurrentSpeechPosition,
  SpeechStatus,
} from '../types';
import { Icon } from './Icon';

interface MobileDockProps {
  status: SpeechStatus;
  current: CurrentSpeechPosition | null;
  speaker: CastMember | null;
  progress: number;
  onToggle: () => void;
  onStop: () => void;
}

export function MobileDock({
  status,
  current,
  speaker,
  progress,
  onToggle,
  onStop,
}: MobileDockProps) {
  if (status === 'idle' && !current) return null;

  const colorIndex = speaker?.colorIndex ?? 0;
  const color = CAST_COLORS[colorIndex % CAST_COLORS.length] ?? CAST_COLORS[0];
  const style = {
    '--speaker-color': color.hex,
    '--speaker-soft': color.soft,
  } as CSSProperties;

  return (
    <div className="mobile-dock" style={style} role="region" aria-label="مشغل سريع">
      <div className="mobile-dock-top">
        <button
          type="button"
          className="mobile-dock-play"
          onClick={onToggle}
          aria-label={status === 'playing' ? 'إيقاف مؤقت' : 'متابعة'}
        >
          <Icon name={status === 'playing' ? 'pause' : 'play'} size={20} />
        </button>
        <div className="mobile-dock-copy">
          <span className="mobile-dock-speaker">
            <span className="player-speaker-dot" />
            {speaker?.name ?? 'الحكواتي'}
          </span>
          <span className="mobile-dock-excerpt">
            {current?.chunk.text ?? 'استمع إلى قصتك'}
          </span>
        </div>
        <button
          type="button"
          className="icon-button icon-button--ghost"
          onClick={onStop}
          aria-label="إيقاف"
        >
          <Icon name="stop" size={16} />
        </button>
      </div>
      <div className="mobile-dock-progress">
        <span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
      </div>
      <span className="mobile-dock-percent">
        {toArabicDigits(Math.round(progress))}%
      </span>
    </div>
  );
}
