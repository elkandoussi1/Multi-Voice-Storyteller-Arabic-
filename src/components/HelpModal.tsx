import { toArabicDigits } from '../lib/scriptParser';
import { Icon } from './Icon';
import { Modal } from './Modal';

interface HelpModalProps {
  open: boolean;
  voiceCount: number;
  supported: boolean;
  onClose: () => void;
  onRefreshVoices: () => void;
}

export function HelpModal({
  open,
  voiceCount,
  supported,
  onClose,
  onRefreshVoices,
}: HelpModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="كيف يعمل الحكواتي؟"
      eyebrow="دليل سريع"
      footer={
        <>
          <button type="button" className="button button--ghost" onClick={onRefreshVoices}>
            <Icon name="refresh" size={16} />
            أعد البحث عن الأصوات
          </button>
          <button type="button" className="button button--gold" onClick={onClose}>
            فهمت، لنبدأ
          </button>
        </>
      }
      size="lg"
    >
      <div className="help-content">
        <div className="help-hero">
          <span className="help-hero-icon">
            <Icon name="sparkles" size={26} />
          </span>
          <div>
            <h3>حكاية بأصوات متعددة… من المتصفح مباشرة</h3>
            <p>
              لا حساب، لا مفتاح API، ولا إرسال لنصّك. يقرأ المتصفح قصتك
              بمحرك النطق المثبّت على جهازك، ويوزّع الأصوات على الشخصيات.
            </p>
          </div>
        </div>

        <div className={`voice-health ${voiceCount > 0 ? 'is-good' : 'is-bad'}`}>
          <span className="status-dot" />
          {!supported
            ? 'هذا المتصفح لا يدعم النطق الصوتي.'
            : voiceCount > 0
              ? `${toArabicDigits(voiceCount)} صوت عربي جاهز على جهازك.`
              : 'لا يوجد صوت عربي مثبّت حاليًا. اتبع الخطوات بالأسفل.'}
          <button type="button" className="inline-action" onClick={onRefreshVoices}>
            <Icon name="refresh" size={14} /> تحديث
          </button>
        </div>

        <details className="help-section" open>
          <summary>
            <Icon name="file" size={18} /> ثلاث خطوات فقط
          </summary>
          <ol className="help-steps">
            <li>
              <strong>اكتب القصة</strong> في المحرّر، أو اختر مثالًا جاهزًا.
            </li>
            <li>
              <strong>وزّع الأدوار</strong>: اكتب <code>الراوي:</code> ثم
              النص، و<code>سارة:</code> ثم الحوار. ويمكنك ترك التطبيق
              يوزّع الأصوات تلقائيًا.
            </li>
            <li>
              <strong>استمع</strong> واضغط أي مقطع في المعاينة للبدء من
              عنده. لا تحتاج إلى اتصال بالإنترنت.
            </li>
          </ol>
        </details>

        <details className="help-section">
          <summary>
            <Icon name="wand" size={18} /> كيف تكتب حوارًا متعدد الأصوات؟
          </summary>
          <p>هناك طريقتان، ويمكنك مزجهما:</p>
          <div className="help-example">
            <div className="help-example-title">١. اسم الشخصية ثم نقطتان</div>
            <pre>{`الراوي: في قديم الزمان، عاشت فتاة اسمها سارة.
سارة: هل تسمع ذلك الصوت؟
الراوي: نظرت سارة إلى النافذة، فلم تجد أحدًا.`}</pre>
          </div>
          <div className="help-example">
            <div className="help-example-title">٢. الحوار بين علامتي تنصيص</div>
            <pre>{`نظرت سارة إلى النافذة وقالت: «من هناك؟»
فأجابتها نجمة صغيرة: «أنا صديقتك الجديدة.»`}</pre>
          </div>
          <p className="help-note">
            <Icon name="info" size={14} />
            إذا لم تكتب اسم الشخصية، سيعطيك التطبيق شخصية افتراضية
            («شخصية ١» أو «شخصية ٢»). يمكنك تغيير صوتها من «طاقم الأصوات».
          </p>
        </details>

        <details className="help-section">
          <summary>
            <Icon name="globe" size={18} /> إضافة صوت عربي إلى جهازك
          </summary>
          <div className="voice-setup-grid">
            <div className="voice-setup-card">
              <h4>أندرويد</h4>
              <p>
                الإعدادات ← النظام ← اللغات والإدخال ← إخراج تحويل النص إلى
                كلام ← محرك Google ← تثبيت بيانات الصوت ← العربية.
              </p>
            </div>
            <div className="voice-setup-card">
              <h4>آيفون / آيباد</h4>
              <p>
                الإعدادات ← إمكانية الوصول ← المحتوى المنطوق ← الأصوات ←
                العربية، ثم نزّل الصوت المناسب.
              </p>
            </div>
            <div className="voice-setup-card">
              <h4>ويندوز</h4>
              <p>
                الإعدادات ← الوقت واللغة ← اللغة والمنطقة ← أضف العربية ←
                حزمة الكلام. أو استخدم Microsoft Edge.
              </p>
            </div>
            <div className="voice-setup-card">
              <h4>ماك</h4>
              <p>
                إعدادات النظام ← إمكانية الوصول ← المحتوى المنطوق ← صوت
                النظام ← إدارة الأصوات ← العربية.
              </p>
            </div>
          </div>
          <p className="help-note">
            <Icon name="info" size={14} />
            بعد التثبيت، أعد تحميل الصفحة واضغط «تحديث» في الأعلى. تعتمد
            الأصوات المتاحة على جهازك ونظامك.
          </p>
        </details>

        <details className="help-section">
          <summary>
            <Icon name="lock" size={18} /> الخصوصية ولماذا لا نحتاج Gemini؟
          </summary>
          <p>
            كل النطق والتصدير يحدثان داخل المتصفح. لا يوجد خادم، ولا
            تيليمتري، ولا حساب. يُحفظ النص والإعدادات في
            <strong> التخزين المحلي </strong>
            بجهازك فقط، ويمكنك مسحه من زر «مسح» في المحرّر.
          </p>
          <p>
            بدلًا من Gemini، نستخدم
            <strong> Web Speech API </strong>
            المدمجة في المتصفح للاستماع الفوري، ومحرك
            <strong> Piper </strong>
            المحلي لتصدير WAV. لا تحتاج أي مفتاح API.
          </p>
        </details>

        <details className="help-section">
          <summary>
            <Icon name="downloadCloud" size={18} /> التصدير والتثبيت
          </summary>
          <p>
            زر «تنزيل WAV» يُنشئ ملفًا صوتيًا بصوت الراوي عبر محرك محلي
            يُنزّل مرة واحدة (نحو ٦٣ ميجابايت). الاستماع متعدد الأصوات
            يعمل فورًا دون أي تنزيل.
          </p>
          <p>
            لتثبيت التطبيق على الهاتف أو الحاسوب، استخدم زر «ثبّت
            التطبيق» أو قائمة المتصفح ← «تثبيت». بعد التثبيت يعمل
            التطبيق دون إنترنت.
          </p>
        </details>
      </div>
    </Modal>
  );
}
