import { Icon } from './Icon';
import { Modal } from './Modal';

interface InstallModalProps {
  open: boolean;
  installed: boolean;
  canInstall: boolean;
  isIos: boolean;
  onClose: () => void;
  onInstall: () => void;
}

export function InstallModal({
  open,
  installed,
  canInstall,
  isIos,
  onClose,
  onInstall,
}: InstallModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ثبّت الحكواتي على جهازك"
      eyebrow="تطبيق ويب تقدمي (PWA)"
      footer={
        <>
          <button type="button" className="button button--ghost" onClick={onClose}>
            إغلاق
          </button>
          {canInstall && !installed ? (
            <button type="button" className="button button--gold" onClick={onInstall}>
              <Icon name="install" size={18} />
              تثبيت الآن
            </button>
          ) : null}
        </>
      }
    >
      {installed ? (
        <div className="install-installed">
          <span className="install-success-icon">
            <Icon name="check" size={28} />
          </span>
          <h3>التطبيق مثبّت بالفعل</h3>
          <p>
            افتح الحكواتي من أيقونة التطبيق على شاشتك الرئيسية. سيعمل دون
            اتصال بالإنترنت بعد التحميل الأول.
          </p>
        </div>
      ) : (
        <div className="install-guide">
          <p className="install-intro">
            ثبّت الحكواتي كتطبيق مستقل بلا متجر تطبيقات: أيقونة على الشاشة
            الرئيسية، نافذة خاصة، وعمل دون إنترنت. اختر جهازك:
          </p>

          <div className="install-option">
            <span className="install-option-icon">
              <Icon name="install" size={22} />
            </span>
            <div>
              <h3>أندرويد (Chrome / Edge)</h3>
              <ol>
                <li>افتح رابط التطبيق في Chrome أو Edge.</li>
                <li>
                  اضغط زر التثبيت في شريط العنوان، أو القائمة ⋮ ثم
                  «تثبيت التطبيق» / «إضافة إلى الشاشة الرئيسية».
                </li>
                <li>أكّد التثبيت، ثم افتح الحكواتي من الأيقونة.</li>
              </ol>
            </div>
          </div>

          <div className={`install-option ${isIos ? 'is-highlighted' : ''}`}>
            <span className="install-option-icon">
              <Icon name="share" size={22} />
            </span>
            <div>
              <h3>آيفون / آيباد (Safari)</h3>
              <ol>
                <li>افتح الرابط في متصفح Safari.</li>
                <li>
                  اضغط زر المشاركة <strong>⎋</strong> في شريط Safari.
                </li>
                <li>
                  اختر <strong>«إضافة إلى الشاشة الرئيسية»</strong> ثم
                  «إضافة».
                </li>
              </ol>
            </div>
          </div>

          <div className="install-option">
            <span className="install-option-icon">
              <Icon name="headphones" size={22} />
            </span>
            <div>
              <h3>ويندوز / ماك / لينكس</h3>
              <ol>
                <li>افتح الرابط في Chrome أو Edge.</li>
                <li>
                  اضغط أيقونة التثبيت في شريط العنوان، أو القائمة ثم
                  «تثبيت الحكواتي».
                </li>
                <li>
                  ستُفتح الحكاية في نافذة مستقلة، وستجدها في قائمة
                  التطبيقات.
                </li>
              </ol>
            </div>
          </div>

          <div className="install-note">
            <Icon name="info" size={15} />
            <span>
              لا يظهر زر التثبيت؟ تأكد من فتح الموقع عبر
              <strong> https</strong> (رابط GitHub Pages) وليس ملفًا
              محليًا، ومن استخدام متصفح حديث.
            </span>
          </div>
        </div>
      )}
    </Modal>
  );
}
