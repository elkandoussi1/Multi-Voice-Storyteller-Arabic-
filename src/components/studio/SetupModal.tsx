import { useEffect, useState } from 'react';
import { Icon } from '../Icon';
import { Modal } from '../Modal';
import type { Credentials, ProviderId } from '../../studio/types';
import { PROVIDERS, PROVIDER_ORDER } from '../../studio/providers';
import { AZURE_REGIONS, maskSecret } from '../../studio/credentials';
import type { ProviderStatus } from '../../studio/useVoiceLibrary';

interface SetupModalProps {
  open: boolean;
  initialProvider: ProviderId;
  credentials: Credentials;
  status: Record<ProviderId, ProviderStatus>;
  onApply: (draft: Credentials, provider: ProviderId) => Promise<string | null>;
  onClose: () => void;
}

const REPO_RELAY =
  'https://github.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-/blob/main/relay/README.md';
const WORKER_RAW =
  'https://raw.githubusercontent.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-/main/relay/worker.js';

type CopyState = 'idle' | 'busy' | 'done' | 'error';

export function SetupModal({
  open,
  initialProvider,
  credentials,
  status,
  onApply,
  onClose,
}: SetupModalProps) {
  const [tab, setTab] = useState<ProviderId>(initialProvider);
  const [draft, setDraft] = useState<Credentials>(credentials);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [copyError, setCopyError] = useState<'fetch' | 'clipboard' | null>(null);

  useEffect(() => {
    if (!open) return;
    setTab(initialProvider);
    setDraft(credentials);
    setError(null);
    setBusy(false);
    setCopyState('idle');
    setCopyError(null);
  }, [open, initialProvider, credentials]);

  async function copyWorker() {
    setCopyState('busy');
    let code: string;
    try {
      const response = await fetch(WORKER_RAW, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      code = await response.text();
      if (!code.includes('voiceover-relay') && !code.includes('/tts')) {
        throw new Error('unexpected payload');
      }
    } catch {
      setCopyError('fetch');
      setCopyState('error');
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopyState('done');
      setShowSteps(true);
    } catch {
      setCopyError('clipboard');
      setCopyState('error');
      setShowSteps(true);
    }
  }

  async function apply(provider: ProviderId) {
    setBusy(true);
    setError(null);
    try {
      const message = await onApply(draft, provider);
      if (message) {
        setError(message);
        return;
      }
      onClose();
    } finally {
      setBusy(false);
    }
  }

  const active = status[tab];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="مصادر الأصوات"
      eyebrow="الإعداد مرة واحدة"
      size="lg"
    >
      <div className="st-tabs" role="tablist" aria-label="مصادر الأصوات">
        {PROVIDER_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`st-tab${tab === id ? ' is-active' : ''}`}
            onClick={() => {
              setTab(id);
              setError(null);
            }}
          >
            {status[id].voices.length > 0 ? (
              <Icon name="check" size={13} />
            ) : (
              <Icon
                name={PROVIDERS[id].info.requiresSetup ? 'lock' : 'waveform'}
                size={13}
              />
            )}
            {PROVIDERS[id].info.shortLabel}
          </button>
        ))}
      </div>

      <p className="st-setup-desc">{PROVIDERS[tab].info.description}</p>

      {tab === 'edge' ? (
        <div className="st-setup-body">
          <div className="st-note">
            <Icon name="info" size={16} />
            <div>
              <strong>لماذا نحتاج رابطًا؟</strong>
              <p>
                خدمة الأصوات العصبية ترفض الاتصال المباشر من المتصفحات غير Edge.
                ننشر عاملًا صغيرًا مجانيًا على Cloudflare مرة واحدة، وبعدها تعمل
                كل الأصوات من أي متصفح وعلى أي جهاز.
              </p>
            </div>
          </div>

          <div className="st-setup-actions">
            <button
              type="button"
              className="st-btn st-btn--ghost st-btn--sm"
              onClick={() => {
                void copyWorker();
              }}
              disabled={copyState === 'busy'}
            >
              <Icon
                name={copyState === 'done' ? 'check' : 'copy'}
                size={15}
              />
              {copyState === 'busy'
                ? 'نجلب الكود…'
                : copyState === 'done'
                  ? 'تم نسخ كود العامل'
                  : 'انسخ كود العامل'}
            </button>

            <button
              type="button"
              className="st-btn st-btn--ghost st-btn--sm"
              onClick={() => setShowSteps((value) => !value)}
              aria-expanded={showSteps}
            >
              <Icon name="chevron" size={15} />
              {showSteps ? 'إخفاء خطوات النشر' : 'خطوات النشر (دقيقتان)'}
            </button>
          </div>

          {copyState === 'error' ? (
            <p className="st-hint">
              {copyError === 'clipboard'
                ? 'تعذّر النسخ التلقائي (المتصفح منع الوصول إلى الحافظة). افتح '
                : 'تعذّر جلب الكود تلقائيًا. افتح '}
              <a href={WORKER_RAW} target="_blank" rel="noreferrer">
                الملف الخام
              </a>{' '}
              وانسخ محتواه يدويًا.
            </p>
          ) : null}

          {showSteps ? (
            <ol className="st-steps">
              <li>
                افتح{' '}
                <a href="https://dash.cloudflare.com/sign-up" target="_blank" rel="noreferrer">
                  حساب Cloudflare المجاني
                </a>{' '}
                (لا يحتاج بطاقة بنكية).
              </li>
              <li>
                من القائمة: <strong>Workers &amp; Pages</strong> ←{' '}
                <strong>Create</strong> ← <strong>Worker</strong>، وسمّه{' '}
                <code>voiceover-relay</code>.
              </li>
              <li>
                اضغط <strong>Deploy</strong>، ثم <strong>Edit code</strong>،
                وامسح المحتوى الافتراضي، والصق الكود الذي نسخته بالأعلى، ثم{' '}
                <strong>Deploy</strong> مرة أخرى.
              </li>
              <li>
                انسخ الرابط الذي يظهر:{' '}
                <code>https://voiceover-relay.&lt;حسابك&gt;.workers.dev</code>.
              </li>
              <li>الصقه في الحقل أدناه واضغط «تحقّق واربط».</li>
            </ol>
          ) : null}

          <a
            className="st-link"
            href={REPO_RELAY}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="external" size={14} /> دليل النشر الكامل مع الملف
          </a>

          <label className="st-input-label" htmlFor="relay-url">
            رابط Relay
          </label>
          <input
            id="relay-url"
            className="st-input"
            dir="ltr"
            placeholder="https://voiceover-relay.you.workers.dev"
            value={draft.edgeRelayUrl}
            onChange={(event) =>
              setDraft({ ...draft, edgeRelayUrl: event.target.value })
            }
          />
          <p className="st-hint">
            أكثر من ٣٠٠ صوت و١٦ لهجة عربية، دون مفتاح ولا اشتراك.
          </p>
        </div>
      ) : null}

      {tab === 'azure' ? (
        <div className="st-setup-body">
          <p className="st-hint">
            أنشئ مورد <strong>Speech</strong> من بوابة Azure، ثم انسخ المفتاح
            والمنطقة. الطبقة المجانية F0 تمنح نحو ٥٠٠ ألف حرف شهريًا.
          </p>

          <label className="st-input-label" htmlFor="azure-key">
            المفتاح (Key 1)
            {credentials.azureKey ? (
              <span className="st-mask">{maskSecret(credentials.azureKey)}</span>
            ) : null}
          </label>
          <input
            id="azure-key"
            className="st-input"
            dir="ltr"
            type="password"
            autoComplete="off"
            placeholder="مفتاح Azure Speech"
            value={draft.azureKey}
            onChange={(event) =>
              setDraft({ ...draft, azureKey: event.target.value })
            }
          />

          <label className="st-input-label" htmlFor="azure-region">
            المنطقة
          </label>
          <select
            id="azure-region"
            className="st-input"
            value={draft.azureRegion}
            onChange={(event) =>
              setDraft({ ...draft, azureRegion: event.target.value })
            }
          >
            {AZURE_REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {tab === 'elevenlabs' ? (
        <div className="st-setup-body">
          <p className="st-hint">
            أعلى واقعية، ودعم استنساخ الصوت. أنشئ مفتاحًا من{' '}
            <a
              href="https://elevenlabs.io/app/settings/api-keys"
              target="_blank"
              rel="noreferrer"
            >
              إعدادات حسابك
            </a>
            . الحصة المجانية شهرية ومحدودة.
          </p>

          <label className="st-input-label" htmlFor="el-key">
            المفتاح
            {credentials.elevenLabsKey ? (
              <span className="st-mask">
                {maskSecret(credentials.elevenLabsKey)}
              </span>
            ) : null}
          </label>
          <input
            id="el-key"
            className="st-input"
            dir="ltr"
            type="password"
            autoComplete="off"
            placeholder="xi-api-key"
            value={draft.elevenLabsKey}
            onChange={(event) =>
              setDraft({ ...draft, elevenLabsKey: event.target.value })
            }
          />
          <p className="st-hint">
            يبقى المفتاح في هذا المتصفح فقط ولا يُرسل إلى أي جهاز وسيط.
          </p>
        </div>
      ) : null}

      {tab === 'local' ? (
        <div className="st-setup-body">
          <div className="st-note">
            <Icon name="waveform" size={16} />
            <div>
              <strong>محرك داخل الجهاز</strong>
              <p>
                يعمل دون أي إعداد أو إنترنت بعد أول تنزيل (نحو ٦٣ ميجابايت).
                يغطي صوتًا عربيًا واحدًا وجودته أقل من الأصوات العصبية، لذلك
                نضعه كخيار احتياطي.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="st-btn st-btn--ghost st-btn--wide"
            onClick={() => {
              void apply('local');
            }}
            disabled={busy}
          >
            استخدام المحرك المحلي
          </button>
        </div>
      ) : null}

      {active.error ? (
        <p className="st-error" role="alert">
          <Icon name="warning" size={15} /> {active.error}
        </p>
      ) : null}

      {error ? (
        <p className="st-error" role="alert">
          <Icon name="warning" size={15} /> {error}
        </p>
      ) : null}

      {active.voices.length > 0 ? (
        <p className="st-ok">
          <Icon name="check" size={15} /> متّصل · {active.voices.length} صوت
          متاح
        </p>
      ) : null}

      {tab !== 'local' ? (
        <div className="st-setup-foot">
          <button
            type="button"
            className="st-btn st-btn--primary"
            onClick={() => {
              void apply(tab);
            }}
            disabled={busy}
          >
            {busy ? (
              <>
                <span className="st-spinner" aria-hidden="true" /> نتحقّق…
              </>
            ) : (
              <>
                <Icon name="check" size={16} /> تحقّق واربط
              </>
            )}
          </button>
          <button
            type="button"
            className="st-btn st-btn--ghost"
            onClick={onClose}
            disabled={busy}
          >
            لاحقًا
          </button>
        </div>
      ) : null}

      <p className="st-privacy">
        <Icon name="lock" size={13} /> المفاتيح تُحفظ في تخزين هذا المتصفح فقط،
        ولا تمرّ عبر أي خادم لنا.
      </p>
    </Modal>
  );
}