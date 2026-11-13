import {
  useEffect,
  useRef,
  type CSSProperties,
} from 'react';
import { CAST_COLORS, ROLES } from '../constants';
import { toArabicDigits } from '../lib/scriptParser';
import type {
  CastMember,
  CurrentSpeechPosition,
  StorySegment,
} from '../types';
import { Icon } from './Icon';

interface ScriptPreviewProps {
  segments: StorySegment[];
  cast: CastMember[];
  current: CurrentSpeechPosition | null;
  autoScroll: boolean;
  onPlayFrom: (segmentId: string) => void;
}

function segmentStyle(colorIndex: number): CSSProperties {
  const color = CAST_COLORS[colorIndex % CAST_COLORS.length] ?? CAST_COLORS[0];
  return {
    '--cast-color': color.hex,
    '--cast-soft': color.soft,
  } as CSSProperties;
}

export function ScriptPreview({
  segments,
  cast,
  current,
  autoScroll,
  onPlayFrom,
}: ScriptPreviewProps) {
  const nodeRefs = useRef(new Map<string, HTMLElement>());
  const lastScrolledSegmentRef = useRef<string | null>(null);

  useEffect(() => {
    if (!autoScroll || !current) {
      lastScrolledSegmentRef.current = null;
      return;
    }
    if (lastScrolledSegmentRef.current === current.segmentId) return;

    lastScrolledSegmentRef.current = current.segmentId;
    const node = nodeRefs.current.get(current.segmentId);
    if (!node) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    node.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  }, [autoScroll, current]);

  const castByKey = new Map(cast.map((member) => [member.key, member]));
  const narrator = cast.find((member) => member.isNarrator);

  return (
    <section
      className="panel preview-panel"
      aria-labelledby="preview-title"
    >
      <div className="panel-head">
        <div>
          <p className="eyebrow">
            <Icon name="waveform" size={14} /> المعاينة الحيّة
          </p>
          <h2 id="preview-title" className="panel-title">
            معاينة الأدوار
          </h2>
        </div>
        <span className="preview-count">
          {toArabicDigits(segments.length)} مقطع
        </span>
      </div>

      {segments.length === 0 ? (
        <div className="preview-empty">
          <span className="preview-empty-icon">
            <Icon name="book" size={28} />
          </span>
          <p>ستظهر هنا معاينة الأدوار بعد أن تكتب قصتك.</p>
          <span>كل مقطع يمكن تشغيله من بدايته بضغطة واحدة.</span>
        </div>
      ) : (
        <>
          <div className="preview-legend">
            <span className="legend-item">
              <span
                className="legend-dot"
                style={{
                  background:
                    CAST_COLORS[(narrator?.colorIndex ?? 0) % CAST_COLORS.length]
                      .hex,
                }}
              />
              الراوي
            </span>
            {cast
              .filter((member) => !member.isNarrator)
              .slice(0, 5)
              .map((member) => (
                <span key={member.key} className="legend-item">
                  <span
                    className="legend-dot"
                    style={{
                      background:
                        CAST_COLORS[member.colorIndex % CAST_COLORS.length]
                          .hex,
                    }}
                  />
                  {member.name}
                </span>
              ))}
            <span className="legend-hint">
              <Icon name="volume" size={12} /> اضغط أي مقطع للاستماع منه
            </span>
          </div>

          <div className="segment-list">
            {segments.map((segment) => {
              const speaker =
                castByKey.get(segment.speakerKey) ?? narrator ?? cast[0];
              const colorIndex = speaker?.colorIndex ?? 0;
              const isCurrent = current?.segmentId === segment.id;
              const chunk =
                isCurrent && current ? current.chunk : null;
              const role = ROLES[segment.role];

              return (
                <article
                  key={segment.id}
                  ref={(node) => {
                    if (node) nodeRefs.current.set(segment.id, node);
                    else nodeRefs.current.delete(segment.id);
                  }}
                  className={`segment ${
                    segment.kind === 'dialogue'
                      ? 'segment--dialogue'
                      : 'segment--narration'
                  } ${isCurrent ? 'is-current' : ''}`}
                  style={segmentStyle(colorIndex)}
                >
                  <header className="segment-head">
                    <span className="segment-speaker">
                      <span className="segment-dot" />
                      {speaker?.name ?? segment.speakerName}
                    </span>
                    <span className="segment-role">
                      {role.emoji} {role.shortLabel}
                    </span>
                    <button
                      type="button"
                      className="segment-play"
                      onClick={() => onPlayFrom(segment.id)}
                      aria-label={`استمع من بداية مقطع ${speaker?.name ?? ''}`}
                      title="استمع من هنا"
                    >
                      <Icon name="play" size={13} />
                    </button>
                  </header>

                  <p className="segment-text">
                    {chunk ? (
                      <>
                        {segment.text.slice(0, chunk.start)}
                        <mark>{segment.text.slice(chunk.start, chunk.end)}</mark>
                        {segment.text.slice(chunk.end)}
                      </>
                    ) : (
                      segment.text
                    )}
                  </p>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
