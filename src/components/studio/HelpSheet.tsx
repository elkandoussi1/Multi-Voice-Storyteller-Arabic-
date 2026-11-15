import { Icon } from '../Icon';
import { Modal } from '../Modal';

interface HelpSheetProps {
  open: boolean;
  onClose: () => void;
}

const SOURCES = [
  {
    name: 'Edge Neural (مجاني)',
    quality: 'عالية جدًا',
    note: '٣٠٠+ صوت، ٧٠+ لغة، ١٦ لهجة عربية. يحتاج نشر Relay مرة واحدة.',
  },
  {
    name: 'Azure Speech',
    quality: 'عالية جدًا',
    note: 'نفس الأصوات عبر واجهة Microsoft الرسمية، بحصة مجانية شهرية.',
  },
  {
    name: 'ElevenLabs',
    quality: 'الأعلى واقعية',
    note: 'أفضل في الأداء العاطفي والاستنساخ، بمفتاحك الخاص وحصة محدودة.',
  },
  {
    name: 'المحرك المحلي',
    quality: 'متوسطة',
    note: 'يعمل دون إنترنت بعد أول تنزيل، وصوت عربي واحد. للاحتياط فقط.',
  },
];

export function HelpSheet({ open, onClose }: HelpSheetProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="دليل سريع"
      title="كيف يعمل الاستوديو؟"
      size="lg"
    >
      <ol className="st-steps st-steps--roomy">
        <li>
          <strong>اكتب أو الصق النص.</strong> الاستوديو يقسّمه إلى مقاطع ويكتشف
          المتحدثين تلقائيًا من صيغة <code>الاسم: النص</code> أو من علامات
          الحوار «…».
        </li>
        <li>
          <strong>اختر صوتًا لكل متحدث.</strong> اضغط بطاقة المتحدث ثم اختر من
          المكتبة. يمكنك سماع نموذج قصير قبل الاختيار.
        </li>
        <li>
          <strong>اضبط الأداء واضغط «ولّد».</strong> يبني الاستوديو ملفًا واحدًا
          بوقفات مدروسة، ويعطيك WAV مع SRT وVTT ونسخة نصية.
        </li>
      </ol>

      <h3 className="st-subtitle">مصادر الأصوات</h3>
      <div className="st-table">
        {SOURCES.map((source) => (
          <div key={source.name} className="st-table-row">
            <span className="st-table-name">{source.name}</span>
            <span className="st-table-quality">{source.quality}</span>
            <span className="st-table-note">{source.note}</span>
          </div>
        ))}
      </div>

      <h3 className="st-subtitle">نصائح لجودة أعلى</h3>
      <ul className="st-bullets">
        <li>اكتب الجُمل كاملة، وضع نقطة بدل الفاصلة حيث تريد وقفة.</li>
        <li>
          الأرقام والتواريخ تُقرأ حسب اللغة؛ اكتبها بالحروف إن أردت نطقًا أدق.
        </li>
        <li>
          للأسماء الأجنبية داخل نصّ عربي، جرّب كتابتها بالحروف العربية أو استخدم
          صوتًا يفهم اللغتين.
        </li>
        <li>
          فعّل وضع الهاتف الأفقي لتحصل على مساحة أكبر للمكتبة والمقاطع.
        </li>
      </ul>

      <h3 className="st-subtitle">اختصارات</h3>
      <p className="st-hint">
        <kbd>Ctrl</kbd> + <kbd>Enter</kbd> لتوليد التعليق، <kbd>مسافة</kbd> أثناء
        تشغيل الملف.
      </p>

      <p className="st-privacy">
        <Icon name="lock" size={13} /> لا يُرسل نصك إلى خادم لنا. يذهب مباشرة إلى
        مزوّد الصوت الذي اخترته، أو يبقى داخل جهازك مع المحرك المحلي.
      </p>
    </Modal>
  );
}