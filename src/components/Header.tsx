import { APP_NAME, APP_TAGLINE } from '../constants';
import { Icon } from './Icon';

interface HeaderProps {
  installed: boolean;
  onInstall: () => void;
  onHelp: () => void;
}

export function Header({ installed, onInstall, onHelp }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <Icon name="book" size={28} />
          <span className="brand-spark">
            <Icon name="sparkles" size={14} />
          </span>
        </div>
        <div className="brand-copy">
          <div className="brand-title-row">
            <h1 className="brand-title">{APP_NAME}</h1>
            <span className="brand-chip">نسخة ٢</span>
          </div>
          <p className="brand-tagline">{APP_TAGLINE}</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="header-badges" aria-label="مزايا التطبيق">
          <span className="mini-badge">
            <Icon name="lock" size={13} /> بلا مفاتيح API
          </span>
          <span className="mini-badge">
            <Icon name="headphones" size={13} /> يعمل دون إنترنت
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
