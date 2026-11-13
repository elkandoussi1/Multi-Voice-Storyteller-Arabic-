import type { CSSProperties } from 'react';
import {
  CAST_COLORS,
  ROLES,
  ROLE_OPTIONS,
} from '../constants';
import { toArabicDigits } from '../lib/scriptParser';
import type { CastMember, VoiceRole } from '../types';
import { Icon } from './Icon';

interface CastPanelProps {
  cast: CastMember[];
  onRoleChange: (key: string, role: VoiceRole) => void;
  onNarratorRoleChange: (role: VoiceRole) => void;
  onSample: (member: CastMember) => void;
  onReset: () => void;
  onTrySample: () => void;
}

function castStyle(colorIndex: number): CSSProperties {
  const color = CAST_COLORS[colorIndex % CAST_COLORS.length] ?? CAST_COLORS[0];
  return {
    '--cast-color': color.hex,
    '--cast-soft': color.soft,
  } as CSSProperties;
}

function roleLabel(key: VoiceRole): string {
  return `${ROLES[key].emoji} ${ROLES[key].shortLabel}`;
}

function RoleSelect({
  value,
  onChange,
  label,
}: {
  value: VoiceRole;
  onChange: (role: VoiceRole) => void;
  label: string;
}) {
  return (
    <select
      className="select select--compact"
      value={value}
      onChange={(event) => onChange(event.target.value as VoiceRole)}
      aria-label={label}
    >
      {ROLE_OPTIONS.map((role) => (
        <option key={role} value={role}>
          {roleLabel(role)}
        </option>
      ))}
    </select>
  );
}

export function CastPanel({
  cast,
  onRoleChange,
  onNarratorRoleChange,
  onSample,
  onReset,
  onTrySample,
}: CastPanelProps) {
  const narrator = cast.find((member) => member.isNarrator) ?? cast[0];
  const characters = cast.filter((member) => !member.isNarrator);

  return (
    <section className="panel cast-panel" aria-labelledby="cast-title">
      <div className="panel-head">
        <div>
          <p className="eyebrow">
            <Icon name="user" size={14} /> الخطوة الثالثة
          </p>
          <h2 id="cast-title" className="panel-title">
            طاقم الأصوات
          </h2>
        </div>
        {characters.length > 0 ? (
          <button
            type="button"
            className="text-button"
            onClick={onReset}
            title="إعادة توزيع الأدوار تلقائيًا"
          >
            <Icon name="refresh" size={14} /> توزيع تلقائي
          </button>
        ) : null}
      </div>

      {narrator ? (
        <article className="cast-card cast-card--narrator" style={castStyle(0)}>
          <span className="cast-avatar" aria-hidden="true">
            <Icon name="mic" size={18} />
          </span>
          <div className="cast-copy">
            <div className="cast-name-row">
              <h3>{narrator.name}</h3>
              <span className="cast-count">
                {toArabicDigits(narrator.lineCount)} مقطع
              </span>
            </div>
            <p>يروي المشاهد والوصف، ويحتفظ بالصوت الأساسي.</p>
          </div>
          <div className="cast-actions">
            <RoleSelect
              value={narrator.role}
              onChange={onNarratorRoleChange}
              label="صوت الراوي"
            />
            <button
              type="button"
              className="icon-button icon-button--soft"
              onClick={() => onSample(narrator)}
              aria-label="استمع إلى صوت الراوي"
              title="استمع إلى صوت الراوي"
            >
              <Icon name="volume" size={17} />
            </button>
          </div>
        </article>
      ) : null}

      {characters.length > 0 ? (
        <div className="cast-list">
          {characters.map((member) => (
            <article
              key={member.key}
              className="cast-card"
              style={castStyle(member.colorIndex)}
            >
              <span className="cast-avatar" aria-hidden="true">
                {member.name.slice(0, 1)}
              </span>
              <div className="cast-copy">
                <div className="cast-name-row">
                  <h3>{member.name}</h3>
                  <span className="cast-count">
                    {toArabicDigits(member.lineCount)} مقطع
                  </span>
                </div>
                <p>{ROLES[member.role].label}</p>
              </div>
              <div className="cast-actions">
                <RoleSelect
                  value={member.role}
                  onChange={(role) => onRoleChange(member.key, role)}
                  label={`صوت ${member.name}`}
                />
                <button
                  type="button"
                  className="icon-button icon-button--soft"
                  onClick={() => onSample(member)}
                  aria-label={`استمع إلى صوت ${member.name}`}
                  title={`استمع إلى صوت ${member.name}`}
                >
                  <Icon name="volume" size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="cast-empty">
          <span className="cast-empty-icon">
            <Icon name="quote" size={24} />
          </span>
          <div>
            <strong>لا توجد شخصيات بعد</strong>
            <p>
              أضف حوارًا بين علامتي تنصيص <code>«…»</code> أو اكتب اسم
              الشخصية ثم نقطتين، مثل <code>سارة:</code>.
            </p>
            <button
              type="button"
              className="inline-action"
              onClick={onTrySample}
            >
              <Icon name="sparkles" size={15} /> جرّب قصة فيها عدة شخصيات
            </button>
          </div>
        </div>
      )}

      <p className="cast-note">
        <Icon name="wand" size={13} /> وزّعنا الأدوار تلقائيًا حسب أسماء
        الشخصيات. يمكنك تغيير صوت أي شخصية من القائمة.
      </p>
    </section>
  );
}
