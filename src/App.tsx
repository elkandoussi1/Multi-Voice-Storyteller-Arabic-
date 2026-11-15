import { useCallback, useState } from 'react';
import { APP_NAME, MAX_STORY_LENGTH, SAMPLE_STORIES, STORAGE_KEY_INSTALL_DISMISSED } from './constants';
import { CastBoard } from './components/studio/CastBoard';
import { DeliveryPanel } from './components/studio/DeliveryPanel';
import { EditorPanel } from './components/studio/EditorPanel';
import { HelpSheet } from './components/studio/HelpSheet';
import { SegmentBoard } from './components/studio/SegmentBoard';
import { SetupModal } from './components/studio/SetupModal';
import { Transport } from './components/studio/Transport';
import { VoiceLibrary } from './components/studio/VoiceLibrary';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Icon } from './components/Icon';
import { InstallBanner } from './components/InstallBanner';
import { InstallModal } from './components/InstallModal';
import { Toast } from './components/Toast';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useToast } from './hooks/useToast';
import { PROVIDERS } from './studio/providers';
import { useStudio } from './studio/useStudio';

const SAMPLES = SAMPLE_STORIES.map(({ id, title }) => ({ id, title }));

function readBannerDismissed(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_INSTALL_DISMISSED);
    if (!raw) return false;
    const timestamp = Number(raw);
    if (!Number.isFinite(timestamp)) return false;
    return Date.now() - timestamp < 14 * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function App() {
  const { toast, showToast, dismissToast } = useToast();
  const studio = useStudio(showToast);
  const pwa = usePwaInstall();

  const [helpOpen, setHelpOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(readBannerDismissed);

  const shownProvider =
    studio.rows.find((row) => row.key === studio.activeKey)?.voice?.provider ??
    studio.settings.provider;
  const providerLabel = PROVIDERS[shownProvider].info.shortLabel;

  const handleInstall = useCallback(async () => {
    if (pwa.installed) {
      setInstallOpen(true);
      return;
    }
    if (pwa.canInstall) {
      const outcome = await pwa.promptInstall();
      if (outcome === 'accepted') {
        showToast('تم تثبيت الاستوديو على جهازك.', 'success');
      } else if (outcome === 'unavailable') {
        setInstallOpen(true);
      }
      return;
    }
    setInstallOpen(true);
  }, [pwa, showToast]);

  const handleDismissBanner = useCallback(() => {
    setBannerDismissed(true);
    try {
      window.localStorage.setItem(
        STORAGE_KEY_INSTALL_DISMISSED,
        String(Date.now()),
      );
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const bannerVisible =
    !pwa.installed &&
    !bannerDismissed &&
    (pwa.canInstall || pwa.isIos);

  return (
    <ErrorBoundary>
      <div className="st-app">
        <div className="ambient ambient--one" aria-hidden="true" />
        <div className="ambient ambient--two" aria-hidden="true" />

        <Header
          installed={pwa.installed}
          providerLabel={providerLabel}
          providerReady={studio.ready[shownProvider]}
          onInstall={handleInstall}
          onHelp={() => setHelpOpen(true)}
          onSetup={() => studio.openSetup(shownProvider)}
        />

        <InstallBanner
          visible={bannerVisible}
          canInstall={pwa.canInstall}
          isIos={pwa.isIos}
          onInstall={handleInstall}
          onDismiss={handleDismissBanner}
        />

        <main className="st-layout">
          <div className="st-col st-col--main">
            <EditorPanel
              text={studio.text}
              words={studio.words}
              characters={studio.characters}
              estimatedSeconds={studio.seconds}
              segments={studio.segments.length}
              speakers={studio.rows.length}
              saved={studio.saved}
              maxLength={MAX_STORY_LENGTH}
              onChange={studio.setText}
              onSample={studio.loadSample}
              onClear={studio.clearText}
              onPaste={() => {
                void studio.pasteText();
              }}
              samples={SAMPLES}
            />

            <Transport
              state={studio.generation}
              take={studio.take}
              player={studio.player}
              canGenerate={studio.canGenerate}
              estimatedChars={studio.characters}
              notice={studio.notice}
              onGenerate={() => {
                void studio.generate();
              }}
              onCancel={studio.cancel}
              onDownload={studio.download}
            />

            <SegmentBoard
              segments={studio.segments}
              voiceNames={studio.voiceNames}
              take={studio.take}
              time={studio.player.time}
              onSeek={studio.player.seek}
            />
          </div>

          <aside className="st-col st-col--side">
            <VoiceLibrary
              voices={studio.library.voices}
              activeKey={studio.activeVoiceKey}
              targetName={studio.targetName}
              ready={studio.ready}
              previewingKey={studio.previewingKey}
              onSelect={studio.selectVoice}
              onPreview={(voice) => {
                void studio.previewVoice(voice);
              }}
              onSetup={studio.openSetup}
            />

            <CastBoard
              rows={studio.rows}
              activeKey={studio.activeKey}
              previewingKey={studio.previewingKey}
              onPick={studio.setCastVoice}
              onPreview={studio.previewRow}
              onReset={studio.resetCast}
            />

            <DeliveryPanel
              settings={studio.settings}
              providerLabel={providerLabel}
              providerReady={studio.ready[shownProvider]}
              onChange={studio.setSettings}
              onOpenSetup={() => studio.openSetup(shownProvider)}
            />
          </aside>
        </main>

        <footer className="app-footer">
          <div className="footer-brand">
            <span className="footer-logo">
              <Icon name="mic" size={16} />
            </span>
            <div>
              <strong>{APP_NAME}</strong>
              <p>
                أصوات عصبية حقيقية، مونتاج تلقائي، وتصدير WAV مع ملف ترجمة
                زمني. مفاتيحك تبقى في متصفحك.
              </p>
            </div>
          </div>
          <div className="footer-meta">
            <span>
              <Icon name="lock" size={13} /> لا تتبّع ولا تحليلات
            </span>
            <a
              href="https://github.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-"
              target="_blank"
              rel="noreferrer noopener"
            >
              المصدر على GitHub <Icon name="external" size={14} />
            </a>
          </div>
        </footer>

        <SetupModal
          open={studio.setupOpen}
          initialProvider={studio.setupProvider}
          credentials={studio.credentials}
          status={studio.library.status}
          onApply={studio.applyCredentials}
          onClose={studio.closeSetup}
        />

        <HelpSheet open={helpOpen} onClose={() => setHelpOpen(false)} />

        <InstallModal
          open={installOpen}
          installed={pwa.installed}
          canInstall={pwa.canInstall}
          isIos={pwa.isIos}
          onClose={() => setInstallOpen(false)}
          onInstall={handleInstall}
        />

        <Toast toast={toast} onDismiss={dismissToast} />
      </div>
    </ErrorBoundary>
  );
}

export default App;