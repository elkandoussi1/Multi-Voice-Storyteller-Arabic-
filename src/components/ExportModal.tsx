import { MAX_EXPORT_LENGTH } from '../constants';
import { toArabicDigits } from '../lib/scriptParser';
import { Icon } from './Icon';
import { Modal } from './Modal';

export type ExportStatus = 'idle' | 'running' | 'done' | 'error';

interface ExportModalProps {
  open: boolean;
  status: ExportStatus;
  progress: number;
  message: string;
  error: string | null;
  fileSize: number | null;
  onClose: () => void;
  onStart: () => void;
  onCancel: () => void;
  onDownload: () => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${toArabicDigits(Math.round(bytes / 1024))} كيلوبايت`;
  }
  return `${toArabicDigits((bytes / (1024 * 1024)).toFixed(1))} ميجابايت`;
}

export function ExportModal({
  open,
  status,
  progress,
  message,
  error,
  fileSize,
  onClose,
  onStart,
  onCancel,
  onDownload,
}: ExportModalProps) {
  const isRunning = status === 'running';

  const footer =
    status === 'idle' ? (
      <>
        <button type="button" className="button button--ghost" onClick={onClose}>
          لاحقًا
        </button>
        <button type="button" className="button button--gold" onClick={onStart}>
          <Icon name="downloadCloud" size={18} />
          ابدأ التصدير
        </button>
      </>
    ) : status === 'running' ? (
      <>
        <span className="modal-foot-note">يمكنك متابعة الاستماع بعد الانتهاء.</span>
        <button type="button" className="button button--ghost" onClick={onCancel}>
          إلغاء
        </button>
      </>
    ) : status === 'done' ? (
      <>
        <button type="button" className="button button--ghost" onClick={onClose}>
          إغلاق
        </button>
        <button type="button" className="button button--gold" onClick={onDownload}>
          <Icon name="download" size={18} />
          تنزيل ملف WAV
        </button>
      </>
    ) : (
      <>
        <button type="button" className="button button--ghost" onClick={onClose}>
          إغلاق
        </button>
        <button type="button" className="button button--gold" onClick={onStart}>
          <Icon name="refresh" size={18} />
          إعادة المحاولة
        </button>
      </>
    );

  return (
    <Modal
      open={open}
      onClose={isRunning ? onCancel : onClose}
      title="تصدير الحكاية بصيغة WAV"
      eyebrow="ملف صوتي قابل للتنزيل والمشاركة"
      footer={footer}
      size="md"
    >
      {status === 'idle' ? (
        <div className="export-intro">
          <div className="export-hero">
            <span className="export-hero-icon">
              <Icon name="waveform" size={30} />
            </span>
            <div>
              <h3>محرّك صوتي محلي داخل المتصفح</h3>
              <p>
                يُنشئ ملف WAV بصوت الراوي المختار، دون إرسال قصتك إلى أي
                خادم. عند أول استخدام يُنزّل محرك الصوت (نحو ٦٣ ميجابايت)،
                ثم يُعاد استخدامه دون تنزيل جديد.
              </p>
            </div>
          </div>

          <ul className="export-list">
            <li>
              <Icon name="check" size={15} /> ملف WAV بجودة واضحة يعمل على
              الهاتف والحاسوب.
            </li>
            <li>
              <Icon name="check" size={15} /> يُحفظ المحرك على جهازك بعد
              التنزيل الأول.
            </li>
            <li>
              <Icon name="info" size={15} /> التصدير بصوت الراوي فقط؛
              للاستماع متعدد الأصوات استخدم زر التشغيل.
            </li>
            <li>
              <Icon name="clock" size={15} /> قد يستغرق التوليد دقيقة أو
              أكثر على الهاتف.
            </li>
          </ul>

          <div className="export-callout">
            <Icon name="lock" size={16} />
            <span>
              التصدير متاح للنصوص حتى{' '}
              {toArabicDigits(MAX_EXPORT_LENGTH)} حرف. النصوص الأطول
              يمكن تقسيمها إلى أجزاء.
            </span>
          </div>
        </div>
      ) : null}

      {status === 'running' ? (
        <div className="export-progress">
          <div className="export-progress-head">
            <span>{message}</span>
            <strong>{toArabicDigits(Math.round(progress))}%</strong>
          </div>
          <div
            className="progress-track progress-track--large"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <span
              className="progress-fill"
              style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
            />
          </div>
          <p className="export-running-note">
            <Icon name="info" size={14} />
            لا تغلق الصفحة أثناء المعالجة. يمكنك إلغاء العملية من الزر
            بالأسفل.
          </p>
        </div>
      ) : null}

      {status === 'done' ? (
        <div className="export-done">
          <span className="export-done-icon">
            <Icon name="check" size={30} />
          </span>
          <h3>ملفك الصوتي جاهز</h3>
          <p>
            تم إنشاء الملف بنجاح{fileSize ? ` (${formatSize(fileSize)})` : ''}.
            يمكنك تنزيله الآن ومشاركته أو الاستماع إليه لاحقًا.
          </p>
          <div className="export-file">
            <Icon name="file" size={18} />
            <span>hakawati-story.wav</span>
            {fileSize ? <small>{formatSize(fileSize)}</small> : null}
          </div>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="export-error" role="alert">
          <span className="export-error-icon">
            <Icon name="warning" size={24} />
          </span>
          <h3>تعذّر إكمال التصدير</h3>
          <p>{error ?? 'حدث خطأ غير متوقع.'}</p>
          <p className="export-error-hint">
            الاستماع المباشر يعمل دائمًا دون هذا التنزيل. جرّب متصفح
            Chrome أو Edge على الحاسوب إن استمرت المشكلة.
          </p>
        </div>
      ) : null}
    </Modal>
  );
}
