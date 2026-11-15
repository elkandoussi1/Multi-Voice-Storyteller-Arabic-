import { Icon } from '../Icon';
import type { StudioSettings } from '../../studio/types';
import { DELIVERY_PRESETS, presetById } from '../../studio/presets';

interface DeliveryPanelProps {
  settings: StudioSettings;
  providerLabel: string;
  providerReady: boolean;
  onChange: (patch: Partial<StudioSettings>) => void;
  onOpenSetup: () => void;
}

function percent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${Math.round(value)}%`;
}

export function DeliveryPanel({
  settings,
  providerLabel,
  providerReady,
  onChange,
  onOpenSetup,
}: DeliveryPanelProps) {
  const preset = presetById(settings.styleId);
  const effectiveRate = Math.min(2, Math.max(0.5, settings.rate * preset.rateMul));

  return (
    <section className="st-card" aria-label="إعدادات الأداء">
      <header className="st-card-head">
        <div>
          <p className="st-eyebrow">الخطوة ٣</p>
          <h2 className="st-title">الأداء والصوت</h2>
        </div>
        <span className={`st-source${providerReady ? ' is-ok' : ' is-locked'}`}>
          <Icon name={providerReady ? 'check' : 'lock'} size={13} />
          {providerLabel}
        </span>
      </header>

      <div className="st-field">
        <span className="st-field-label">أسلوب الأداء</span>
        <div className="st-presets">
          {DELIVERY_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`st-preset${settings.styleId === item.id ? ' is-active' : ''}`}
              onClick={() => onChange({ styleId: item.id })}
              title={item.description}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="st-hint">{preset.description}</p>
      </div>

      <div className="st-field">
        <label className="st-range-row">
          <span className="st-field-label">السرعة</span>
          <span className="st-value">{effectiveRate.toFixed(2)}×</span>
        </label>
        <input
          className="st-range"
          type="range"
          min={0.5}
          max={2}
          step={0.01}
          value={settings.rate}
          onChange={(event) => onChange({ rate: Number(event.target.value) })}
        />
        <div className="st-range-scale">
          <span>أبطأ</span>
          <span>طبيعي</span>
          <span>أسرع</span>
        </div>
      </div>

      <div className="st-field">
        <label className="st-range-row">
          <span className="st-field-label">النبرة</span>
          <span className="st-value">{percent(settings.pitch)}</span>
        </label>
        <input
          className="st-range"
          type="range"
          min={-50}
          max={50}
          step={1}
          value={settings.pitch}
          onChange={(event) => onChange({ pitch: Number(event.target.value) })}
        />
        <div className="st-range-scale">
          <span>أعمق</span>
          <span>طبيعي</span>
          <span>أعلى</span>
        </div>
      </div>

      <div className="st-field st-field--split">
        <div>
          <label className="st-range-row">
            <span className="st-field-label">وقفة بين المتحدثين</span>
            <span className="st-value">{settings.segmentGapMs}ms</span>
          </label>
          <input
            className="st-range"
            type="range"
            min={0}
            max={1500}
            step={20}
            value={settings.segmentGapMs}
            onChange={(event) =>
              onChange({ segmentGapMs: Number(event.target.value) })
            }
          />
        </div>
        <div>
          <label className="st-range-row">
            <span className="st-field-label">وقفة داخل النص</span>
            <span className="st-value">{settings.chunkGapMs}ms</span>
          </label>
          <input
            className="st-range"
            type="range"
            min={0}
            max={600}
            step={10}
            value={settings.chunkGapMs}
            onChange={(event) =>
              onChange({ chunkGapMs: Number(event.target.value) })
            }
          />
        </div>
      </div>

      <button
        type="button"
        className="st-btn st-btn--ghost st-btn--wide"
        onClick={onOpenSetup}
      >
        <Icon name="settings" size={16} />
        {providerReady ? 'إدارة مصادر الأصوات' : 'اربط الأصوات العصبية'}
      </button>
    </section>
  );
}