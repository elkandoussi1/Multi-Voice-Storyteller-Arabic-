import { useMemo, useState } from 'react';
import { Icon } from '../Icon';
import type { ProviderId, VoiceOption } from '../../studio/types';
import { localeMeta } from '../../studio/voices';
import { PROVIDERS, PROVIDER_ORDER } from '../../studio/providers';

interface VoiceLibraryProps {
  voices: VoiceOption[];
  activeKey: string | null;
  targetName: string;
  ready: Record<ProviderId, boolean>;
  previewingKey: string | null;
  onSelect: (voice: VoiceOption) => void;
  onPreview: (voice: VoiceOption) => void;
  onSetup: (provider: ProviderId) => void;
}

type Family = 'all' | 'arabic' | 'world';
type GenderFilter = 'all' | 'female' | 'male';

const PROVIDER_BADGE: Record<ProviderId, string> = {
  edge: 'مجاني',
  azure: 'Azure',
  elevenlabs: 'ElevenLabs',
  local: 'محلي',
};

function genderLabel(gender: VoiceOption['gender']): string {
  if (gender === 'female') return 'أنثى';
  if (gender === 'male') return 'ذكر';
  return 'محايد';
}

export function VoiceLibrary({
  voices,
  activeKey,
  targetName,
  ready,
  previewingKey,
  onSelect,
  onPreview,
  onSetup,
}: VoiceLibraryProps) {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<Family>('all');
  const [gender, setGender] = useState<GenderFilter>('all');
  const [provider, setProvider] = useState<'all' | ProviderId>('all');
  const [limit, setLimit] = useState(40);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return voices.filter((voice) => {
      const meta = localeMeta(voice.locale);
      if (family === 'arabic' && !meta.arabic) return false;
      if (family === 'world' && meta.arabic) return false;
      if (gender !== 'all' && voice.gender !== gender) return false;
      if (provider !== 'all' && voice.provider !== provider) return false;
      if (!needle) return true;
      return (
        voice.name.toLowerCase().includes(needle) ||
        voice.locale.toLowerCase().includes(needle) ||
        meta.label.includes(needle) ||
        (voice.tags ?? []).some((tag) => tag.toLowerCase().includes(needle))
      );
    });
  }, [voices, query, family, gender, provider]);

  const visible = filtered.slice(0, limit);
  let lastLocale = '';

  return (
    <section className="st-card st-card--voices" aria-label="مكتبة الأصوات">
      <header className="st-card-head">
        <div>
          <p className="st-eyebrow">مكتبة الأصوات</p>
          <h2 className="st-title">
            صوت: <span className="st-accent">{targetName}</span>
          </h2>
        </div>
        <span className="st-count">{filtered.length}</span>
      </header>

      <div className="st-voice-filters">
        <label className="st-search">
          <Icon name="globe" size={16} />
          <input
            type="search"
            value={query}
            placeholder="ابحث باسم الصوت أو اللغة…"
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(40);
            }}
          />
        </label>

        <div className="st-chip-row" role="group" aria-label="تصفية اللغة">
          {(
            [
              ['all', 'كل اللغات'],
              ['arabic', 'العربية ولهجاتها'],
              ['world', 'لغات العالم'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`st-chip${family === value ? ' is-active' : ''}`}
              onClick={() => setFamily(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="st-chip-row" role="group" aria-label="تصفية الجنس">
          {(
            [
              ['all', 'الكل'],
              ['female', 'أنثى'],
              ['male', 'ذكر'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`st-chip${gender === value ? ' is-active' : ''}`}
              onClick={() => setGender(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="st-chip-row" role="group" aria-label="تصفية المصدر">
          <button
            type="button"
            className={`st-chip${provider === 'all' ? ' is-active' : ''}`}
            onClick={() => setProvider('all')}
          >
            كل المصادر
          </button>
          {PROVIDER_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={`st-chip${provider === id ? ' is-active' : ''}${ready[id] ? '' : ' is-locked'}`}
              onClick={() => setProvider(id)}
            >
              {PROVIDERS[id].info.shortLabel}
              {ready[id] ? null : <Icon name="lock" size={12} />}
            </button>
          ))}
        </div>
      </div>

      <div className="st-voice-list" role="list">
        {visible.length === 0 ? (
          <p className="st-empty">لا يوجد صوت مطابق. جرّب بحثًا آخر أو أزل التصفية.</p>
        ) : null}

        {visible.map((voice) => {
          const meta = localeMeta(voice.locale);
          const key = `${voice.provider}:${voice.id}`;
          const isActive = key === activeKey;
          const isReady = ready[voice.provider];
          const header = voice.locale !== lastLocale ? meta : null;
          lastLocale = voice.locale;

          return (
            <div key={key} role="listitem">
              {header ? (
                <p className="st-locale-head">
                  <span aria-hidden="true">{header.flag}</span> {header.label}
                  <span className="st-locale-code">{voice.locale}</span>
                </p>
              ) : null}

              <div className={`st-voice${isActive ? ' is-active' : ''}`}>
                <button
                  type="button"
                  className="st-voice-main"
                  onClick={() =>
                    isReady ? onSelect(voice) : onSetup(voice.provider)
                  }
                  aria-pressed={isActive}
                >
                  <span className="st-voice-avatar" aria-hidden="true">
                    {meta.flag}
                  </span>
                  <span className="st-voice-copy">
                    <span className="st-voice-name">
                      {voice.name}
                      {voice.premium ? (
                        <span className="st-badge st-badge--premium">
                          <Icon name="star" size={10} /> مميّز
                        </span>
                      ) : null}
                    </span>
                    <span className="st-voice-meta">
                      {genderLabel(voice.gender)} · {meta.label}
                      {voice.tags && voice.tags.length > 0
                        ? ` · ${voice.tags.slice(0, 2).join(' · ')}`
                        : ''}
                    </span>
                  </span>
                  <span
                    className={`st-badge${
                      isReady
                        ? ` st-badge--${voice.provider}`
                        : ' st-badge--locked'
                    }`}
                    title={PROVIDERS[voice.provider].info.label}
                  >
                    {isReady ? PROVIDER_BADGE[voice.provider] : 'غير مربوط'}
                  </span>
                  {isActive ? (
                    <span className="st-voice-check" aria-hidden="true">
                      <Icon name="check" size={16} />
                    </span>
                  ) : null}
                </button>

                <button
                  type="button"
                  className="st-voice-play"
                  onClick={() => onPreview(voice)}
                  aria-label={`اسمع نموذج صوت ${voice.name}`}
                  title="اسمع نموذجًا"
                >
                  {previewingKey === key ? (
                    <span className="st-spinner" aria-hidden="true" />
                  ) : (
                    <Icon name="play" size={15} />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {limit < filtered.length ? (
        <button
          type="button"
          className="st-btn st-btn--ghost st-btn--wide"
          onClick={() => setLimit((value) => value + 60)}
        >
          اعرض المزيد ({filtered.length - limit})
        </button>
      ) : null}
    </section>
  );
}