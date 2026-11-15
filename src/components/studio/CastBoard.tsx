import { Icon } from '../Icon';
import { CAST_COLORS, ROLES, NARRATOR_KEY } from '../../constants';
import type { CastMember } from '../../types';
import type { VoiceOption } from '../../studio/types';
import { localeMeta } from '../../studio/voices';

export interface CastRow {
  member: CastMember;
  voice: VoiceOption | null;
  custom: boolean;
}

interface CastBoardProps {
  rows: CastRow[];
  activeKey: string;
  previewingKey: string | null;
  onPick: (key: string) => void;
  onPreview: (key: string) => void;
  onReset: () => void;
}

export function CastBoard({
  rows,
  activeKey,
  previewingKey,
  onPick,
  onPreview,
  onReset,
}: CastBoardProps) {
  if (rows.length === 0) {
    return null;
  }

  return (
    <section className="st-card" aria-label="طاقم الأصوات">
      <header className="st-card-head">
        <div>
          <p className="st-eyebrow">الخطوة ٢</p>
          <h2 className="st-title">طاقم الأصوات</h2>
        </div>
        <button
          type="button"
          className="st-btn st-btn--ghost st-btn--sm"
          onClick={onReset}
        >
          <Icon name="refresh" size={15} /> توزيع تلقائي
        </button>
      </header>

      <p className="st-hint">
        كل متحدث في النص له صوت مستقل. اضغط على أي بطاقة لتغيير صوتها من المكتبة.
      </p>

      <div className="st-cast">
        {rows.map(({ member, voice, custom }, index) => {
          const color = CAST_COLORS[index % CAST_COLORS.length];
          const key = member.isNarrator ? NARRATOR_KEY : member.key;
          const isActive = activeKey === key;
          const locale = voice ? localeMeta(voice.locale) : null;

          return (
            <div
              key={key}
              className={`st-cast-card${isActive ? ' is-active' : ''}`}
              style={{ borderColor: isActive ? color.hex : undefined }}
            >
              <button
                type="button"
                className="st-cast-main"
                onClick={() => onPick(key)}
                aria-pressed={isActive}
              >
                <span
                  className="st-avatar"
                  style={{ background: color.soft, color: color.hex }}
                  aria-hidden="true"
                >
                  {member.isNarrator ? '📖' : member.name.slice(0, 1)}
                </span>
                <span className="st-cast-copy">
                  <span className="st-cast-name">
                    {member.name}
                    {member.isNarrator ? (
                      <span className="st-tag">الراوي</span>
                    ) : null}
                  </span>
                  <span className="st-cast-role">
                    {ROLES[member.role].shortLabel} · {member.lineCount} مقطع
                  </span>
                  <span className="st-cast-voice">
                    {voice ? (
                      <>
                        <span aria-hidden="true">{locale?.flag}</span>{' '}
                        {voice.name}
                        {custom ? <em className="st-em">مخصّص</em> : null}
                      </>
                    ) : (
                      'لم يُختر صوت بعد'
                    )}
                  </span>
                </span>
              </button>

              <button
                type="button"
                className="st-voice-play"
                onClick={() => onPreview(key)}
                aria-label={`اسمع نموذج صوت ${member.name}`}
                title="اسمع نموذجًا"
                disabled={!voice}
              >
                {previewingKey === key ? (
                  <span className="st-spinner" aria-hidden="true" />
                ) : (
                  <Icon name="headphones" size={15} />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}