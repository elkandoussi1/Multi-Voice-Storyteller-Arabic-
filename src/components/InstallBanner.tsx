import { Icon } from './Icon';

interface InstallBannerProps {
  visible: boolean;
  canInstall: boolean;
  isIos: boolean;
  onInstall: () => void;
  onDismiss: () => void;
}

export function InstallBanner({
  visible,
  canInstall,
  isIos,
  onInstall,
  onDismiss,
}: InstallBannerProps) {
  if (!visible) return null;

  return (
    <aside className="install-banner" aria-label="تثبيت التطبيق">
      <span className="install-banner-icon">
        <Icon name="install" size={24} />
      </span>
      <div className="install-banner-copy">
        <strong>ثبّت الحكواتي على جهازك</strong>
        <p>
          {isIos
            ? 'أضفه إلى الشاشة الرئيسية من زر المشاركة في Safari، ليعمل كتطبيق مستقل دون إنترنت.'
            : 'أيقونة على شاشتك، نافذة مستقلة، وعمل دون إنترنت بعد التحميل الأول.'}
        </p>
      </div>
      <div className="install-banner-actions">
        <button
          type="button"
          className="button button--gold button--small"
          onClick={onInstall}
        >
          <Icon name="install" size={16} />
          {canInstall ? 'تثبيت الآن' : 'طريقة التثبيت'}
        </button>
        <button
          type="button"
          className="icon-button icon-button--ghost"
          onClick={onDismiss}
          aria-label="إخفاء التنبيه"
        >
          <Icon name="close" size={17} />
        </button>
      </div>
    </aside>
  );
}
