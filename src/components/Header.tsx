import { APP_NAME, APP_TAGLINE } from '../constants';
import { Icon } from './Icon';

interface HeaderProps {
  installed: boolean;
  providerLabel: string;
  providerReady: boolean;
  onInstall: () => void;
  onHelp: () => void;
  onSetup: () => void;
}

export function Header({
  installed,
  providerLabel,
  providerReady,
  onInstall,
  onHelp,
  onSetup,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <Icon name="mic" size={26} />
          <span className="brand-spark">
            <Icon name="sparkles" size={14} />
          </span>
        </div>
        <div className="brand-copy">
          <div className="brand-title-row">
            <h1 className="brand-title">{APP_NAME}</h1>
            <span className="brand-chip">استوديو</span>
          </div>
          <p className="brand-tagline">{APP_TAGLINE}</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className={`st-source-chip${providerReady ? ' is-ok' : ''}`}
          onClick={onSetup}
          title="إدارة مصادر الأصوات"
        >
          <span className="st-dot" aria-hidden="true" />
          {providerReady ? providerLabel : 'اربط الأصوات العصبية'}
          <Icon name="settings" size={14} />
        </button>

        <div className="header-badges" aria-label="مزايا الاستوديو">
          <span className="mini-badge">
            <Icon name="globe" size={13} /> ٣٠٠+ صوت
          </span>
          <span className="mini-badge">
            <Icon name="waveform" size={13} /> WAV + SRT
          </span>
        </div>

        <button
          type="button"
          className="button button--ghost header-help"
          onClick={onHelp}
        >
          <Icon name="info" size={17} />
          <span>كيف يعمل؟</span>
        </button>

        {!installed ? (
          <button
            type="button"
            className="button button--gold header-install"
            onClick={onInstall}
          >
            <Icon name="install" size={17} />
            <span>ثبّت التطبيق</span>
          </button>
        ) : (
          <span className="installed-pill">
            <Icon name="check" size={15} />
            مثبّت على جهازك
          </span>
        )}
      </div>
    </header>
  );
}