import { useMemo, type CSSProperties } from 'react';
import { Icon } from '../Icon';
import { CAST_COLORS } from '../../constants';
import type { StorySegment } from '../../types';
import type { Take } from '../../studio/types';
import { formatClock } from '../../studio/audio';

interface SegmentBoardProps {
  segments: StorySegment[];
  voiceNames: Record<string, string>;
  take: Take | null;
  time: number;
  onSeek: (seconds: number) => void;
}

export function SegmentBoard({
  segments,
  voiceNames,
  take,
  time,
  onSeek,
}: SegmentBoardProps) {
  const speakerOrder = useMemo(() => {
    const map = new Map<string, number>();
    for (const segment of segments) {
      if (!map.has(segment.speakerKey)) map.set(segment.speakerKey, map.size);
    }
    return map;
  }, [segments]);

  const pieces = useMemo(() => {
    const map = new Map<string, { start: number; end: number }>();
    if (!take) return map;
    for (const piece of take.pieces) {
      const existing = map.get(piece.segmentId);
      if (existing) {
        existing.end = Math.max(existing.end, piece.end);
        existing.start = Math.min(existing.start, piece.start);
      } else {
        map.set(piece.segmentId, { start: piece.start, end: piece.end });
      }
    }
    return map;
  }, [take]);

  if (segments.length === 0) {
    return (
      <section className="st-card">
        <p className="st-empty">
          اكتب نصًا ليظهر هنا تقسيم المقاطع والمتحدثون تلقائيًا.
        </p>
      </section>
    );
  }

  return (
    <section className="st-card" aria-label="مقاطع النص">
      <header className="st-card-head">
        <div>
          <p className="st-eyebrow">لوحة المقاطع</p>
          <h2 className="st-title">التسلسل الصوتي</h2>
        </div>
        <span className="st-count">{segments.length}</span>
      </header>

      <div className="st-segments">
        {segments.map((segment) => {
          const index = speakerOrder.get(segment.speakerKey) ?? 0;
          const color = CAST_COLORS[index % CAST_COLORS.length];
          const timing = pieces.get(segment.id);
          const isPlaying =
            Boolean(timing) &&
            time >= (timing?.start ?? 0) &&
            time < (timing?.end ?? 0);

          return (
            <button
              key={segment.id}
              type="button"
              className={`st-seg${isPlaying ? ' is-playing' : ''}`}
              style={{ '--seg-color': color.hex } as CSSProperties}
              onClick={() => timing && onSeek(timing.start + 0.01)}
              title={timing ? 'انتقل إلى هذا المقطع' : 'المقطع غير مولّد بعد'}
            >
              <span className="st-seg-bar" aria-hidden="true" />
              <span className="st-seg-body">
                <span className="st-seg-head">
                  <span className="st-seg-speaker" style={{ color: color.hex }}>
                    {segment.speakerName}
                  </span>
                  <span className={`st-seg-kind is-${segment.kind}`}>
                    {segment.kind === 'dialogue' ? 'حوار' : 'سرد'}
                  </span>
                  <span className="st-seg-voice">
                    {voiceNames[segment.speakerKey] ?? ''}
                  </span>
                  {timing ? (
                    <span className="st-seg-time">
                      <Icon name="clock" size={11} />
                      {formatClock(timing.start)}
                    </span>
                  ) : null}
                </span>
                <span className="st-seg-text">{segment.text}</span>
              </span>
              {isPlaying ? (
                <span className="st-eq" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}