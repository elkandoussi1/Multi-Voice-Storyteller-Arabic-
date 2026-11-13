import {
  ACCENTS,
  ACCENT_OPTIONS,
  ROLES,
  ROLE_OPTIONS,
  STYLES,
  STYLE_OPTIONS,
} from '../constants';
import {
  selectVoiceForRole,
  voiceAvailability,
  voiceShortName,
} from '../lib/voiceCatalog';
import { toArabicDigits } from '../lib/scriptParser';
import type {
  AccentId,
  RoleDefinition,
  StorySettings,
  StyleId,
  VoiceRole,
} from '../types';
import { Icon } from './Icon';

interface SettingsPanelProps {
  settings: StorySettings;
  onChange: (patch: Partial<StorySettings>) => void;
  voices: SpeechSynthesisVoice[];
  voiceLoading: boolean;
  voiceError: string | null;
  supported: boolean;
  onSample: () => void;
  onVoiceHelp: () => void;
  onRefreshVoices: () => void;
  onReset: () => void;
}

function roleOptionLabel(role: RoleDefinition): string {
  return `${role.emoji} ${role.label}`;
}

function pitchLabel(value: number): string {
  const formatted = Math.abs(value).toFixed(1);
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${toArabicDigits(formatted)}`;
}

export function SettingsPanel({
  settings,
  onChange,
  voices,
  voiceLoading,
  voiceError,
  supported,
  onSample,
  onVoiceHelp,
  onRefreshVoices,
  onReset,
}: SettingsPanelProps) {
  const availability = voiceAvailability(voices, settings.accent);
  const narratorVoice = selectVoiceForRole(
    voices,
    settings.role,
    settings.accent,
  );
  const role = ROLES[settings.role];
  const style = STYLES[settings.style];
  const effectiveRate = Math.min(
    2,
    Math.max(0.5, role.rate * style.rate * settings.rate),
  );
  const effectivePitch = role.pitch * 2 ** ((style.pitch + settings.pitch) / 12);

  return (
    <section className="panel settings-panel" aria-labelledby="settings-title">
      <div className="panel-head">
        <div>
          <p className="eyebrow">
            <Icon name="settings" size={14} /> الخطوة الثانية
          </p>
          <h2 id="settings-title" className="panel-title">
            إعدادات الصوت
          </h2>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={onReset}
          title="إعادة إعدادات الصوت إلى الوضع الافتراضي"
        >
          <Icon name="refresh" size={14} /> إعادة الضبط
        </button>
      </div>

      <div className="field">
        <label htmlFor="role-select" className="field-label">
          صوت الراوي
        </label>
        <select
          id="role-select"
          className="select"
          value={settings.role}
          onChange={(event) =>
            onChange({ role: event.target.value as VoiceRole })
          }
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {roleOptionLabel(ROLES[option])}
            </option>
          ))}
        </select>
        <p className="field-hint">{role.description}</p>
        <button
          type="button"
          className="inline-action"
          onClick={onSample}
          disabled={!supported}
        >
          <Icon name="volume" size={15} />
          جرّب صوت الراوي
        </button>
      </div>

      <div className="field">
        <div className="field-label-row">
          <label htmlFor="accent-select" className="field-label">
            اللهجة
          </label>
          <span
            className={`availability-dot ${
              availability.hasExact
                ? 'is-good'
                : availability.hasArabic
                  ? 'is-warn'
                  : 'is-bad'
            }`}
          >
            {availability.hasExact
              ? 'متوفر'
              : availability.hasArabic
                ? 'أقرب صوت'
                : 'غير متوفر'}
          </span>
        </div>
        <select
          id="accent-select"
          className="select"
          value={settings.accent}
          onChange={(event) =>
            onChange({ accent: event.target.value as AccentId })
          }
        >
          {ACCENT_OPTIONS.map((option) => {
            const accent = ACCENTS[option];
            return (
              <option key={option} value={option}>
                {accent.emoji} {accent.label}
              </option>
            );
          })}
        </select>
        <p className="field-hint">
          {availability.hasExact
            ? 'وجدنا صوتًا بهذه اللهجة على جهازك.'
            : availability.hasArabic
              ? 'لا توجد هذه اللهجة تحديدًا؛ سيُستخدم أقرب صوت عربي متاح.'
              : 'لا يوجد صوت عربي مثبّت. أضف صوتًا من إعدادات جهازك لتسمع النطق.'}
        </p>
      </div>

      <div className="field">
        <span className="field-label">النمط الدرامي</span>
        <div className="style-grid" role="radiogroup" aria-label="النمط الدرامي">
          {STYLE_OPTIONS.map((option: StyleId) => {
            const styleOption = STYLES[option];
            const active = settings.style === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={active}
                className={`style-chip ${active ? 'is-active' : ''}`}
                onClick={() => onChange({ style: option })}
                title={styleOption.description}
              >
                <span className="style-emoji" aria-hidden="true">
                  {styleOption.emoji}
                </span>
                <span>{styleOption.label}</span>
              </button>
            );
          })}
        </div>
        <p className="field-hint">{style.description}</p>
      </div>

      <div className="field">
        <div className="field-label-row">
          <label htmlFor="rate-slider" className="field-label">
            سرعة الإلقاء
          </label>
          <output htmlFor="rate-slider" className="value-pill">
            {toArabicDigits(settings.rate.toFixed(2))}×
          </output>
        </div>
        <input
          id="rate-slider"
          type="range"
          min={0.6}
          max={1.5}
          step={0.05}
          value={settings.rate}
          onChange={(event) =>
            onChange({ rate: Number(event.target.value) })
          }
          className="range"
        />
        <div className="range-scale">
          <span>أبطأ</span>
          <span>السرعة الفعلية {toArabicDigits(effectiveRate.toFixed(2))}×</span>
          <span>أسرع</span>
        </div>
      </div>

      <div className="field">
        <div className="field-label-row">
          <label htmlFor="pitch-slider" className="field-label">
            النبرة
          </label>
          <output htmlFor="pitch-slider" className="value-pill">
            {pitchLabel(settings.pitch)} نصف درجة
          </output>
        </div>
        <input
          id="pitch-slider"
          type="range"
          min={-6}
          max={6}
          step={0.5}
          value={settings.pitch}
          onChange={(event) =>
            onChange({ pitch: Number(event.target.value) })
          }
          className="range"
        />
        <div className="range-scale">
          <span>أعمق</span>
          <span>
            النبرة الفعلية {toArabicDigits(effectivePitch.toFixed(2))}
          </span>
          <span>أحدّ</span>
        </div>
      </div>

      <div className="field">
        <div className="field-label-row">
          <label htmlFor="volume-slider" className="field-label">
            مستوى الصوت
          </label>
          <output htmlFor="volume-slider" className="value-pill">
            {toArabicDigits(Math.round(settings.volume * 100))}%
          </output>
        </div>
        <input
          id="volume-slider"
          type="range"
          min={0.2}
          max={1}
          step={0.05}
          value={settings.volume}
          onChange={(event) =>
            onChange({ volume: Number(event.target.value) })
          }
          className="range"
        />
      </div>

      <div className="toggle-list">
        <div className="toggle-row">
          <div>
            <span className="toggle-title">تعدد الأصوات</span>
            <p className="toggle-hint">
              لكل شخصية صوت مختلف، والراوي يحتفظ بصوته.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.multiVoice}
            className={`toggle ${settings.multiVoice ? 'is-on' : ''}`}
            onClick={() => onChange({ multiVoice: !settings.multiVoice })}
          >
            <span className="toggle-knob" />
            <span className="sr-only">تعدد الأصوات</span>
          </button>
        </div>

        <div className="toggle-row">
          <div>
            <span className="toggle-title">التمرير التلقائي</span>
            <p className="toggle-hint">
              تتبّع المقطع الذي يُقرأ حاليًا في المعاينة.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.autoScroll}
            className={`toggle ${settings.autoScroll ? 'is-on' : ''}`}
            onClick={() => onChange({ autoScroll: !settings.autoScroll })}
          >
            <span className="toggle-knob" />
            <span className="sr-only">التمرير التلقائي</span>
          </button>
        </div>
      </div>

      <div className="voice-status">
        <div className="voice-status-head">
          <span className="field-label">أصوات جهازك</span>
          <button
            type="button"
            className="icon-button icon-button--ghost"
            onClick={onRefreshVoices}
            aria-label="إعادة البحث عن الأصوات"
            title="إعادة البحث عن الأصوات"
          >
            <Icon name="refresh" size={15} />
          </button>
        </div>

        {voiceLoading ? (
          <div className="voice-status-line is-loading">
            <span className="spinner spinner--small" />
            نبحث عن أصوات جهازك…
          </div>
        ) : !supported ? (
          <div className="voice-status-line is-bad">
            <Icon name="warning" size={16} />
            المتصفح لا يدعم النطق الصوتي.
          </div>
        ) : voiceError ? (
          <div className="voice-status-line is-bad">
            <Icon name="warning" size={16} />
            {voiceError}
          </div>
        ) : availability.arabic === 0 ? (
          <div className="voice-status-line is-bad">
            <Icon name="warning" size={16} />
            لا يوجد صوت عربي مثبّت على هذا الجهاز.
          </div>
        ) : (
          <>
            <div className="voice-status-line is-good">
              <span className="status-dot" />
              {toArabicDigits(availability.arabic)} صوت عربي متاح
            </div>
            <div className="voice-list">
              {voices
                .filter((voice) => voice.lang.toLowerCase().startsWith('ar'))
                .slice(0, 4)
                .map((voice) => (
                  <span key={voice.voiceURI} className="voice-pill">
                    {voiceShortName(voice)}
                    <small>{voice.lang}</small>
                  </span>
                ))}
            </div>
            {narratorVoice ? (
              <p className="voice-picked">
                <Icon name="mic" size={13} /> الراوي سيستخدم:{' '}
                <strong>{voiceShortName(narratorVoice)}</strong>
              </p>
            ) : null}
          </>
        )}

        {availability.arabic === 0 || !supported || voiceError ? (
          <button
            type="button"
            className="inline-action inline-action--warn"
            onClick={onVoiceHelp}
          >
            <Icon name="info" size={15} />
            كيف أضيف صوتًا عربيًا؟
          </button>
        ) : null}

        <p className="privacy-note">
          <Icon name="lock" size={12} /> كل النطق يحدث داخل جهازك؛ لا يُرسل
          نصّك إلى أي خادم.
        </p>
      </div>
    </section>
  );
}
