import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  APP_NAME,
  DEFAULT_SETTINGS,
  INITIAL_STORY,
  MAX_STORY_LENGTH,
  SAMPLE_STORIES,
  STORAGE_KEY_INSTALL_DISMISSED,
} from './constants';
import { CastPanel } from './components/CastPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  ExportModal,
  type ExportStatus,
} from './components/ExportModal';
import { Header } from './components/Header';
import { HelpModal } from './components/HelpModal';
import { Icon } from './components/Icon';
import { InstallBanner } from './components/InstallBanner';
import { InstallModal } from './components/InstallModal';
import { MobileDock } from './components/MobileDock';
import { PlayerCard } from './components/PlayerCard';
import { ScriptPreview } from './components/ScriptPreview';
import { SettingsPanel } from './components/SettingsPanel';
import { StoryEditor } from './components/StoryEditor';
import { Toast } from './components/Toast';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useSpeech } from './hooks/useSpeech';
import { useToast } from './hooks/useToast';
import { useVoices } from './hooks/useVoices';
import { downloadBlob, exportStoryToWav } from './lib/exportAudio';
import {
  buildPlaybackPlan,
  findPlanIndexBySegmentId,
  planDurationSeconds,
} from './lib/playback';
import {
  applyCast,
  formatDuration,
  parseStory,
  buildCast,
} from './lib/scriptParser';
import {
  loadCastOverrides,
  loadSettings,
  loadStory,
  saveCastOverrides,
  saveSettings,
  saveStory,
} from './lib/storage';
import type {
  CastMember,
  ExportProgress,
  StorySettings,
  VoiceRole,
} from './types';

type ModalKind = 'help' | 'install' | 'export' | null;

interface ExportState {
  status: ExportStatus;
  progress: number;
  message: string;
  error: string | null;
  blob: Blob | null;
  url: string | null;
  filename: string;
}

const INITIAL_EXPORT_STATE: ExportState = {
  status: 'idle',
  progress: 0,
  message: '',
  error: null,
  blob: null,
  url: null,
  filename: 'hakawati-story.wav',
};

function copyText(text: string): Promise<boolean> {
  return (async () => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to the legacy path for browsers without Clipboard API.
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.append(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      textarea.remove();
      return copied;
    } catch {
      return false;
    }
  })();
}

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
  const [story, setStory] = useState(() =>
    loadStory(INITIAL_STORY).slice(0, MAX_STORY_LENGTH),
  );
  const [settings, setSettings] = useState<StorySettings>(() =>
    loadSettings(),
  );
  const [castOverrides, setCastOverrides] = useState<
    Partial<Record<string, VoiceRole>>
  >(() => loadCastOverrides());
  const [saved, setSaved] = useState(true);
  const [modal, setModal] = useState<ModalKind>(null);
  const [bannerDismissed, setBannerDismissed] = useState(
    readBannerDismissed,
  );
  const [exportState, setExportState] =
    useState<ExportState>(INITIAL_EXPORT_STATE);

  const exportAbortRef = useRef<AbortController | null>(null);
  const exportUrlRef = useRef<string | null>(null);
  const pwa = usePwaInstall();
  const voices = useVoices();
  const { toast, showToast, dismissToast } = useToast();

  const { cast, segments } = useMemo(() => {
    const parsed = parseStory(story);
    const nextCast = buildCast(parsed, settings.role, castOverrides);
    const nextSegments = applyCast(
      parsed.segments,
      nextCast,
      settings.role,
    );
    return { cast: nextCast, segments: nextSegments };
  }, [story, settings.role, castOverrides]);

  const plan = useMemo(
    () =>
      buildPlaybackPlan({
        segments,
        cast,
        settings,
        voices: voices.voices,
      }),
    // Volume and auto-scroll do not affect the audio plan; excluding them
    // keeps playback running while those preferences change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      segments,
      cast,
      settings.role,
      settings.accent,
      settings.style,
      settings.rate,
      settings.pitch,
      settings.multiVoice,
      voices.voices,
    ],
  );

  const speech = useSpeech({
    plan,
    settings,
    voices: voices.voices,
    onFinish: () => showToast('انتهت الحكاية. يمكنك تصديرها أو سماعها مجددًا.', 'success'),
    onError: (message) => showToast(message, 'error'),
  });

  const currentItem = speech.current
    ? plan[speech.current.planIndex] ?? null
    : null;
  const currentSpeaker = currentItem?.cast ?? null;
  const estimatedSeconds = planDurationSeconds(plan);
  const voiceCount = voices.arabic.length;
  const canShare =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function';

  useEffect(() => {
    setSaved(false);
    const timer = window.setTimeout(() => {
      saveStory(story);
      setSaved(true);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [story]);

  useEffect(() => {
    const timer = window.setTimeout(() => saveSettings(settings), 250);
    return () => window.clearTimeout(timer);
  }, [settings]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => saveCastOverrides(castOverrides),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [castOverrides]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        speech.toggle();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [speech.toggle]);

  useEffect(
    () => () => {
      exportAbortRef.current?.abort();
      if (exportUrlRef.current) {
        URL.revokeObjectURL(exportUrlRef.current);
        exportUrlRef.current = null;
      }
    },
    [],
  );

  const handleStoryChange = useCallback((value: string) => {
    setStory(value.slice(0, MAX_STORY_LENGTH));
  }, []);

  const handleLoadSample = useCallback(
    (id: string) => {
      const sample = SAMPLE_STORIES.find((item) => item.id === id);
      if (!sample) return;
      speech.stop();
      setStory(sample.text);
      setCastOverrides({});
      showToast(`تم تحميل «${sample.title}».`, 'success');
      document
        .querySelector('.story-textarea')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    [showToast, speech],
  );

  const handleClear = useCallback(() => {
    if (!story.trim()) return;
    const confirmed = window.confirm(
      'هل تريد مسح نص القصة من المحرّر؟ الإعدادات ستبقى كما هي.',
    );
    if (!confirmed) return;
    speech.stop();
    setStory('');
    setCastOverrides({});
    showToast('تم مسح النص. المحرّر جاهز لقصة جديدة.', 'info');
  }, [showToast, speech, story]);

  const handleSettingsChange = useCallback(
    (patch: Partial<StorySettings>) => {
      setSettings((previous) => ({ ...previous, ...patch }));
    },
    [],
  );

  const handleCastRoleChange = useCallback(
    (key: string, role: VoiceRole) => {
      setCastOverrides((previous) => ({ ...previous, [key]: role }));
    },
    [],
  );

  const handleNarratorRoleChange = useCallback((role: VoiceRole) => {
    setSettings((previous) => ({ ...previous, role }));
  }, []);

  const handleResetCast = useCallback(() => {
    setCastOverrides({});
    showToast('أعدنا توزيع الأدوار تلقائيًا.', 'success');
  }, [showToast]);

  const handleSampleMember = useCallback(
    (member: CastMember) => {
      if (voiceCount === 0) {
        showToast(
          'لا يوجد صوت عربي مثبّت على هذا الجهاز. أضف صوتًا عربيًا أولًا.',
          'error',
        );
        setModal('help');
        return;
      }
      speech.speakSample(
        member.role,
        member.sample ||
          `مرحبًا، أنا ${member.name}. هكذا سيبدو صوتي في القصة.`,
      );
    },
    [showToast, speech, voiceCount],
  );

  const handlePlayFrom = useCallback(
    (segmentId: string) => {
      const index = findPlanIndexBySegmentId(plan, segmentId);
      if (index < 0) return;
      speech.play(index);
    },
    [plan, speech],
  );

  const handleToggle = useCallback(() => {
    if (!speech.supported) {
      showToast(
        'متصفحك لا يدعم النطق الصوتي. جرّب Chrome أو Edge أو Safari.',
        'error',
      );
      return;
    }
    if (voiceCount === 0) {
      showToast(
        'لا يوجد صوت عربي مثبّت. قد يعمل النطق بالصوت الافتراضي؛ راجع دليل الأصوات.',
        'info',
      );
    }
    speech.toggle();
  }, [showToast, speech, voiceCount]);

  const handleCopy = useCallback(async () => {
    const copied = await copyText(story);
    showToast(
      copied ? 'تم نسخ نص القصة.' : 'تعذّر النسخ من هذا المتصفح.',
      copied ? 'success' : 'error',
    );
  }, [showToast, story]);

  const handleSave = useCallback(() => {
    const blob = new Blob([story], {
      type: 'text/plain;charset=utf-8',
    });
    downloadBlob(blob, 'hakawati-story.txt');
    showToast('تم تنزيل نص القصة.', 'success');
  }, [showToast, story]);

  const handleShare = useCallback(async () => {
    if (!canShare) return;
    try {
      await navigator.share({ title: APP_NAME, text: story });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        showToast('تعذّرت المشاركة من هذا المتصفح.', 'error');
      }
    }
  }, [canShare, showToast, story]);

  const openExport = useCallback(() => {
    if (!story.trim()) {
      showToast('اكتب قصة أولًا لتصديرها.', 'info');
      return;
    }
    if (exportUrlRef.current) {
      URL.revokeObjectURL(exportUrlRef.current);
      exportUrlRef.current = null;
    }
    setExportState(INITIAL_EXPORT_STATE);
    setModal('export');
  }, [showToast, story]);

  const handleExportProgress = useCallback((progress: ExportProgress) => {
    setExportState((previous) => ({
      ...previous,
      progress: progress.percent,
      message: progress.message,
    }));
  }, []);

  const startExport = useCallback(async () => {
    const text = segments.map((segment) => segment.text).join('\n\n').trim();
    if (!text) {
      showToast('لا يوجد نص لتصديره.', 'info');
      return;
    }

    exportAbortRef.current?.abort();
    const controller = new AbortController();
    exportAbortRef.current = controller;

    setExportState({
      status: 'running',
      progress: 0,
      message: 'نبدأ بتجهيز محرك الصوت…',
      error: null,
      blob: null,
      url: null,
      filename: 'hakawati-story.wav',
    });

    try {
      const blob = await exportStoryToWav({
        text,
        settings,
        signal: controller.signal,
        onProgress: handleExportProgress,
      });

      if (controller.signal.aborted) return;

      if (exportUrlRef.current) {
        URL.revokeObjectURL(exportUrlRef.current);
      }
      const url = URL.createObjectURL(blob);
      exportUrlRef.current = url;

      setExportState({
        status: 'done',
        progress: 100,
        message: 'الملف جاهز.',
        error: null,
        blob,
        url,
        filename: 'hakawati-story.wav',
      });
      showToast('تم إنشاء ملف WAV بنجاح.', 'success');
    } catch (error) {
      if (controller.signal.aborted) {
        setExportState((previous) => ({
          ...previous,
          status: 'idle',
          progress: 0,
          message: 'تم إلغاء التصدير.',
          error: null,
        }));
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : 'تعذّر إنشاء الملف الصوتي.';
      setExportState({
        status: 'error',
        progress: 0,
        message: '',
        error: message,
        blob: null,
        url: null,
        filename: 'hakawati-story.wav',
      });
    } finally {
      if (exportAbortRef.current === controller) {
        exportAbortRef.current = null;
      }
    }
  }, [handleExportProgress, segments, settings, showToast]);

  const cancelExport = useCallback(() => {
    exportAbortRef.current?.abort();
    setExportState((previous) => ({
      ...previous,
      status: 'idle',
      progress: 0,
      message: 'تم إلغاء التصدير.',
      error: null,
    }));
  }, []);

  const closeExportModal = useCallback(() => {
    if (exportState.status === 'running') {
      exportAbortRef.current?.abort();
    }
    if (exportUrlRef.current) {
      URL.revokeObjectURL(exportUrlRef.current);
      exportUrlRef.current = null;
    }
    setModal(null);
    setExportState(INITIAL_EXPORT_STATE);
  }, [exportState.status]);

  const downloadExport = useCallback(() => {
    if (!exportState.blob) return;
    downloadBlob(exportState.blob, exportState.filename);
    showToast('بدأ تنزيل ملف WAV.', 'success');
  }, [exportState.blob, exportState.filename, showToast]);

  const handleInstall = useCallback(async () => {
    if (pwa.installed) {
      setModal('install');
      return;
    }

    if (pwa.canInstall) {
      const outcome = await pwa.promptInstall();
      if (outcome === 'accepted') {
        showToast('تم تثبيت الحكواتي على جهازك.', 'success');
        setModal(null);
      } else if (outcome === 'unavailable') {
        setModal('install');
      }
      return;
    }

    setModal('install');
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

  const handleRefreshVoices = useCallback(() => {
    voices.refresh();
    showToast('نبحث عن الأصوات من جديد…', 'info');
  }, [showToast, voices]);

  const handleResetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS });
    showToast('أعدنا إعدادات الصوت إلى الوضع الافتراضي.', 'success');
  }, [showToast]);

  const bannerVisible =
    !pwa.installed &&
    !bannerDismissed &&
    (pwa.canInstall || pwa.isIos);

  const storyEmpty = story.trim().length === 0;

  return (
    <ErrorBoundary>
      <div className="app-shell">
        <div className="ambient ambient--one" aria-hidden="true" />
        <div className="ambient ambient--two" aria-hidden="true" />

        <Header
          installed={pwa.installed}
          onInstall={handleInstall}
          onHelp={() => setModal('help')}
        />

        <InstallBanner
          visible={bannerVisible}
          canInstall={pwa.canInstall}
          isIos={pwa.isIos}
          onInstall={handleInstall}
          onDismiss={handleDismissBanner}
        />

        <main className="workspace">
          <div className="workspace-main">
            <StoryEditor
              story={story}
              saved={saved}
              onChange={handleStoryChange}
              onLoadSample={handleLoadSample}
              onClear={handleClear}
            />
            <ScriptPreview
              segments={segments}
              cast={cast}
              current={speech.current}
              autoScroll={settings.autoScroll}
              onPlayFrom={handlePlayFrom}
            />
          </div>

          <aside className="workspace-side">
            <PlayerCard
              status={speech.status}
              current={speech.current}
              progress={speech.progress}
              speaker={currentSpeaker}
              estimatedSeconds={estimatedSeconds}
              storyLength={story.length}
              voiceAvailable={voiceCount > 0}
              voiceCount={voiceCount}
              error={speech.error}
              canShare={canShare}
              onToggle={handleToggle}
              onStop={speech.stop}
              onRestart={() => speech.play(0)}
              onExport={openExport}
              onCopy={handleCopy}
              onSave={handleSave}
              onShare={handleShare}
              onVoiceHelp={() => setModal('help')}
            />

            <SettingsPanel
              settings={settings}
              onChange={handleSettingsChange}
              voices={voices.voices}
              voiceLoading={voices.loading}
              voiceError={voices.error}
              supported={voices.supported}
              onSample={() => {
                const narrator =
                  cast.find((member) => member.isNarrator) ?? cast[0];
                if (narrator) handleSampleMember(narrator);
              }}
              onVoiceHelp={() => setModal('help')}
              onRefreshVoices={handleRefreshVoices}
              onReset={handleResetSettings}
            />

            <CastPanel
              cast={cast}
              onRoleChange={handleCastRoleChange}
              onNarratorRoleChange={handleNarratorRoleChange}
              onSample={handleSampleMember}
              onReset={handleResetCast}
              onTrySample={() => handleLoadSample('woodcutter')}
            />
          </aside>
        </main>

        <footer className="app-footer">
          <div className="footer-brand">
            <span className="footer-logo">
              <Icon name="book" size={16} />
            </span>
            <div>
              <strong>{APP_NAME}</strong>
              <p>
                يعمل بالكامل داخل متصفحك. لا خادم، لا مفاتيح API، ولا
                تتبّع.
              </p>
            </div>
          </div>
          <div className="footer-meta">
            <span>
              <Icon name="clock" size={13} /> تقدير القصة:{' '}
              {formatDuration(estimatedSeconds)}
            </span>
            <a
              href="https://github.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-"
              target="_blank"
              rel="noreferrer noopener"
            >
              المصدر على GitHub <Icon name="external" size={14} />
            </a>
            <span className="footer-credit">
              تطوير أحمد القندوسي · نسخة مستقلة عن Gemini
            </span>
          </div>
        </footer>

        <MobileDock
          status={speech.status}
          current={speech.current}
          speaker={currentSpeaker}
          progress={speech.progress}
          onToggle={speech.toggle}
          onStop={speech.stop}
        />

        <HelpModal
          open={modal === 'help'}
          voiceCount={voiceCount}
          supported={voices.supported}
          onClose={() => setModal(null)}
          onRefreshVoices={handleRefreshVoices}
        />

        <InstallModal
          open={modal === 'install'}
          installed={pwa.installed}
          canInstall={pwa.canInstall}
          isIos={pwa.isIos}
          onClose={() => setModal(null)}
          onInstall={handleInstall}
        />

        <ExportModal
          open={modal === 'export'}
          status={exportState.status}
          progress={exportState.progress}
          message={exportState.message}
          error={exportState.error}
          fileSize={exportState.blob?.size ?? null}
          onClose={closeExportModal}
          onStart={startExport}
          onCancel={cancelExport}
          onDownload={downloadExport}
        />

        <Toast toast={toast} onDismiss={dismissToast} />

        {storyEmpty ? (
          <span className="sr-only" aria-live="polite">
            المحرّر فارغ. اكتب قصة أو اختر مثالًا للبدء.
          </span>
        ) : null}
      </div>
    </ErrorBoundary>
  );
}

export default App;
