import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { profileForRole, selectVoiceForRole } from '../lib/voiceCatalog';
import { planTotalCharacters } from '../lib/playback';
import type {
  CurrentSpeechPosition,
  PlaybackPlanItem,
  SpeechChunk,
  SpeechStatus,
  StorySettings,
  VoiceRole,
} from '../types';

interface UseSpeechOptions {
  plan: PlaybackPlanItem[];
  settings: StorySettings;
  voices: SpeechSynthesisVoice[];
  onFinish?: () => void;
  onError?: (message: string) => void;
}

interface UseSpeechResult {
  status: SpeechStatus;
  current: CurrentSpeechPosition | null;
  progress: number;
  error: string | null;
  supported: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  play: (startPlanIndex?: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  toggle: () => void;
  speakSample: (role: VoiceRole, text: string) => void;
}

type SpeakResult = 'ended' | 'cancelled' | 'error' | 'stalled';

const ERROR_MESSAGES: Record<string, string> = {
  'not-allowed':
    'المتصفح منع تشغيل الصوت. اضغط زر التشغيل مرة أخرى، وتأكد من عدم كتم صوت الجهاز.',
  'audio-busy':
    'جهاز الصوت مشغول بتطبيق آخر. أغلق التطبيق الآخر ثم أعد المحاولة.',
  'audio-hardware':
    'تعذّر الوصول إلى مكبّر الصوت. تحقق من إعدادات الصوت في جهازك.',
  'synthesis-unavailable':
    'لا يوجد محرك نطق متاح في هذا المتصفح. جرّب Chrome أو Edge أو Safari.',
  'synthesis-failed':
    'فشل محرك النطق في قراءة النص. جرّب نصًا أقصر أو صوتًا آخر.',
  'voice-unavailable':
    'الصوت المحدد غير متاح الآن. اختر صوتًا آخر من إعدادات الصوت.',
  'language-unavailable':
    'لا يوجد صوت عربي مثبّت على جهازك. أضف صوتًا عربيًا من إعدادات النظام ثم أعد المحاولة.',
  network:
    'تعذّر تحميل الصوت من الشبكة. جرّب صوتًا محليًا مثبّتًا على الجهاز.',
  'text-too-long': 'النص طويل جدًا على محرك النطق. جرّب تقسيم القصة.',
  'invalid-argument': 'تعذّر تشغيل النطق بسبب إعداد غير صالح.',
};

function messageForError(error: string | undefined): string {
  if (!error) {
    return 'تعذّر تشغيل النطق. جرّب إعادة المحاولة.';
  }
  return (
    ERROR_MESSAGES[error] ??
    `تعذّر تشغيل النطق (${error}). جرّب صوتًا آخر أو أعد تحميل الصفحة.`
  );
}

function waitUnlessCancelled(
  ms: number,
  runId: number,
  runIdRef: MutableRefObject<number>,
): Promise<boolean> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(runIdRef.current === runId), ms);
  });
}

export function useSpeech({
  plan,
  settings,
  voices,
  onFinish,
  onError,
}: UseSpeechOptions): UseSpeechResult {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [current, setCurrent] = useState<CurrentSpeechPosition | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const runIdRef = useRef(0);
  const mountedRef = useRef(true);
  const statusRef = useRef<SpeechStatus>('idle');
  const planRef = useRef(plan);
  const settingsRef = useRef(settings);
  const voicesRef = useRef(voices);
  const activePlanRef = useRef<PlaybackPlanItem[]>([]);
  const activeSettingsRef = useRef<StorySettings>(settings);
  const onFinishRef = useRef(onFinish);
  const onErrorRef = useRef(onError);
  const lastProgressAtRef = useRef(0);
  const currentRef = useRef<CurrentSpeechPosition | null>(null);

  planRef.current = plan;
  settingsRef.current = settings;
  voicesRef.current = voices;
  onFinishRef.current = onFinish;
  onErrorRef.current = onError;

  const updateStatus = useCallback((next: SpeechStatus) => {
    statusRef.current = next;
    if (mountedRef.current) setStatus(next);
  }, []);

  const updateCurrent = useCallback((next: CurrentSpeechPosition | null) => {
    currentRef.current = next;
    if (mountedRef.current) setCurrent(next);
  }, []);

  const updateProgress = useCallback((next: number) => {
    if (mountedRef.current) {
      setProgress(Math.max(0, Math.min(100, next)));
    }
  }, []);

  const updateError = useCallback(
    (next: string | null) => {
      if (mountedRef.current) setError(next);
      if (next) {
        updateStatus('error');
        onErrorRef.current?.(next);
      }
    },
    [updateStatus],
  );

  const speakOne = useCallback(
    (
      item: PlaybackPlanItem,
      chunk: SpeechChunk,
      runId: number,
      totalCharacters: number,
    ): Promise<SpeakResult> =>
      new Promise((resolve) => {
        if (
          runId !== runIdRef.current ||
          !mountedRef.current ||
          !supported
        ) {
          resolve('cancelled');
          return;
        }

        const synth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(chunk.text);
        const activeSettings = activeSettingsRef.current;

        if (item.profile.voice) {
          utterance.voice = item.profile.voice;
        }
        utterance.lang = item.profile.lang;
        utterance.rate = item.profile.rate;
        utterance.pitch = item.profile.pitch;
        utterance.volume = activeSettings.volume;

        let settled = false;
        let idleChecks = 0;
        let checkTimer: number | undefined;

        const cleanup = () => {
          if (checkTimer !== undefined) {
            window.clearInterval(checkTimer);
            checkTimer = undefined;
          }
        };

        const finish = (result: SpeakResult) => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(result);
        };

        utterance.onstart = () => {
          if (runId !== runIdRef.current) return;
          if (statusRef.current !== 'paused') {
            updateStatus('playing');
          }
        };

        utterance.onboundary = (event) => {
          if (runId !== runIdRef.current) return;
          const now = performance.now();
          if (now - lastProgressAtRef.current < 90) return;
          lastProgressAtRef.current = now;

          const charIndex =
            typeof event.charIndex === 'number' ? event.charIndex : 0;
          const globalPosition = Math.min(
            totalCharacters,
            chunk.globalStart + charIndex,
          );
          if (totalCharacters > 0) {
            updateProgress((globalPosition / totalCharacters) * 100);
          }
        };

        utterance.onend = () => {
          if (runId !== runIdRef.current) {
            finish('cancelled');
            return;
          }
          finish('ended');
        };

        utterance.onerror = (event) => {
          const errorCode = event.error;
          if (
            errorCode === 'interrupted' ||
            errorCode === 'canceled' ||
            runId !== runIdRef.current
          ) {
            finish('cancelled');
            return;
          }

          updateError(messageForError(errorCode));
          finish('error');
        };

        // Some browsers silently drop an utterance (especially after a
        // pause/resume cycle). Detect a genuinely idle engine without
        // cutting off a long utterance that is still being spoken.
        checkTimer = window.setInterval(() => {
          if (settled) return;
          if (runId !== runIdRef.current) {
            finish('cancelled');
            return;
          }
          if (synth.paused) {
            idleChecks = 0;
            return;
          }
          if (!synth.speaking && !synth.pending) {
            idleChecks += 1;
            if (idleChecks >= 2) {
              finish('stalled');
            }
          } else {
            idleChecks = 0;
          }
        }, 4000);

        try {
          synth.speak(utterance);
        } catch {
          updateError('تعذّر بدء النطق في هذا المتصفح. جرّب صوتًا آخر.');
          finish('error');
        }
      }),
    [supported, updateError, updateProgress, updateStatus],
  );

  const speakSequence = useCallback(
    async (startPlanIndex: number, runId: number) => {
      const activePlan = activePlanRef.current;
      const totalCharacters = planTotalCharacters(activePlan);

      for (
        let planIndex = startPlanIndex;
        planIndex < activePlan.length;
        planIndex += 1
      ) {
        if (runId !== runIdRef.current) return;
        const item = activePlan[planIndex];

        for (
          let chunkIndex = 0;
          chunkIndex < item.chunks.length;
          chunkIndex += 1
        ) {
          if (runId !== runIdRef.current) return;
          const chunk = item.chunks[chunkIndex];

          updateCurrent({
            segmentId: item.segment.id,
            chunkIndex,
            planIndex,
            chunk,
          });

          if (totalCharacters > 0) {
            updateProgress(
              Math.min(99.4, (chunk.globalStart / totalCharacters) * 100),
            );
          }

          const result = await speakOne(
            item,
            chunk,
            runId,
            totalCharacters,
          );

          if (runId !== runIdRef.current) return;

          if (result === 'error') return;

          if (result === 'stalled') {
            updateError(
              'توقّف محرك الصوت فجأة. أعد المحاولة، أو اختر صوتًا آخر من إعدادات الصوت.',
            );
            return;
          }

          if (result === 'cancelled') return;
        }

        if (planIndex < activePlan.length - 1) {
          const shouldContinue = await waitUnlessCancelled(
            170,
            runId,
            runIdRef,
          );
          if (!shouldContinue) return;
        }
      }

      if (runId !== runIdRef.current) return;

      updateProgress(100);
      updateCurrent(null);
      updateStatus('idle');
      onFinishRef.current?.();
    },
    [
      speakOne,
      updateCurrent,
      updateError,
      updateProgress,
      updateStatus,
    ],
  );

  const play = useCallback(
    (startPlanIndex = 0) => {
      if (!supported) {
        updateError(
          'متصفحك لا يدعم النطق الصوتي. جرّب Chrome أو Edge أو Safari الحديث.',
        );
        return;
      }

      const planToPlay = planRef.current;
      if (planToPlay.length === 0) {
        updateError('اكتب قصة أولًا، ثم اضغط «استمع».');
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();
      const runId = runIdRef.current + 1;
      runIdRef.current = runId;
      activePlanRef.current = planToPlay;
      activeSettingsRef.current = settingsRef.current;
      lastProgressAtRef.current = 0;

      if (mountedRef.current) setError(null);
      updateProgress(0);
      updateCurrent(null);
      updateStatus('playing');

      const safeStart = Math.max(
        0,
        Math.min(startPlanIndex, planToPlay.length - 1),
      );
      void speakSequence(safeStart, runId);
    },
    [
      speakSequence,
      supported,
      updateCurrent,
      updateError,
      updateProgress,
      updateStatus,
    ],
  );

  const pause = useCallback(() => {
    if (!supported || statusRef.current !== 'playing') return;
    try {
      window.speechSynthesis.pause();
      updateStatus('paused');

      window.setTimeout(() => {
        if (
          mountedRef.current &&
          statusRef.current === 'paused' &&
          !window.speechSynthesis.paused
        ) {
          // Some Android browsers report pause() but keep speaking.
          updateStatus('playing');
        }
      }, 180);
    } catch {
      updateError('تعذّر إيقاف النطق مؤقتًا في هذا المتصفح.');
    }
  }, [supported, updateError, updateStatus]);

  const resume = useCallback(() => {
    if (!supported || statusRef.current !== 'paused') return;
    try {
      window.speechSynthesis.resume();
      updateStatus('playing');
    } catch {
      updateError('تعذّر استئناف النطق. اضغط «استمع» للبدء من جديد.');
    }
  }, [supported, updateError, updateStatus]);

  const stop = useCallback(() => {
    runIdRef.current += 1;
    if (supported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore.
      }
    }
    updateCurrent(null);
    updateProgress(0);
    updateStatus('idle');
    if (mountedRef.current) setError(null);
  }, [supported, updateCurrent, updateProgress, updateStatus]);

  const toggle = useCallback(() => {
    if (statusRef.current === 'playing') {
      pause();
      return;
    }
    if (statusRef.current === 'paused') {
      resume();
      return;
    }
    play(0);
  }, [pause, play, resume]);

  const speakSample = useCallback(
    (role: VoiceRole, text: string) => {
      if (!supported) {
        updateError('متصفحك لا يدعم النطق الصوتي.');
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();
      runIdRef.current += 1;
      const runId = runIdRef.current;

      const activeSettings = settingsRef.current;
      const voice = selectVoiceForRole(
        voicesRef.current,
        role,
        activeSettings.accent,
      );
      const profile = profileForRole(role, activeSettings, voice);

      const utterance = new SpeechSynthesisUtterance(text);
      if (profile.voice) utterance.voice = profile.voice;
      utterance.lang = profile.lang;
      utterance.rate = profile.rate;
      utterance.pitch = profile.pitch;
      utterance.volume = activeSettings.volume;

      if (mountedRef.current) setError(null);
      updateCurrent(null);
      updateProgress(0);
      updateStatus('playing');

      utterance.onend = () => {
        if (runId === runIdRef.current) {
          updateStatus('idle');
        }
      };
      utterance.onerror = (event) => {
        if (runId !== runIdRef.current) return;
        if (
          event.error === 'interrupted' ||
          event.error === 'canceled'
        ) {
          updateStatus('idle');
          return;
        }
        updateError(messageForError(event.error));
      };

      try {
        synth.speak(utterance);
      } catch {
        updateError('تعذّر تشغيل العينة الصوتية.');
      }
    },
    [
      supported,
      updateCurrent,
      updateError,
      updateProgress,
      updateStatus,
    ],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runIdRef.current += 1;
      if (supported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore.
        }
      }
    };
  }, [supported]);

  useEffect(() => {
    if (statusRef.current === 'playing' || statusRef.current === 'paused') {
      stop();
    }
    // The plan changes when the story, cast, voice or pacing changes. Stopping
    // avoids highlighting stale text while a different plan is on screen.
  }, [plan, stop]);

  return {
    status,
    current: currentRef.current ?? current,
    progress,
    error,
    supported,
    isPlaying: status === 'playing',
    isPaused: status === 'paused',
    play,
    pause,
    resume,
    stop,
    toggle,
    speakSample,
  };
}
