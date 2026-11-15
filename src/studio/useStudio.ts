import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MAX_STORY_LENGTH, NARRATOR_KEY, ROLES, SAMPLE_STORIES } from '../constants';
import { countWords, estimateSeconds, parseAndCast } from '../lib/scriptParser';
import { downloadBlob } from '../lib/download';
import type { CastMember, VoiceRole } from '../types';
import {
  isProviderReady,
  loadCredentials,
  normalizeRelayUrl,
  saveCredentials,
} from './credentials';
import { generateTake } from './synth';
import { sampleTextFor, textLooksArabic } from './sampleText';
import { toSrt, toTranscript, toVtt } from './srt';
import { loadProject, saveProject } from './projects';
import { pickVoiceForGender, voiceKey } from './voices';
import { getProvider, PROVIDER_ORDER } from './providers';
import { usePlayer, usePreviewPlayer } from './usePlayer';
import { useVoiceLibrary } from './useVoiceLibrary';
import type {
  CastSlot,
  Credentials,
  GenerationState,
  ProviderId,
  StudioProject,
  Take,
  VoiceOption,
} from './types';
import type { ToastTone } from '../hooks/useToast';

const NARRATOR_ROLE: VoiceRole = 'deepMale';

const IDLE_STATE: GenerationState = {
  phase: 'idle',
  progress: 0,
  done: 0,
  total: 0,
  message: '',
  error: null,
};

export interface CastRowView {
  member: CastMember;
  key: string;
  voice: VoiceOption | null;
  custom: boolean;
}

export function useStudio(showToast: (message: string, tone?: ToastTone) => void) {
  const [project, setProject] = useState<StudioProject>(() =>
    loadProject(SAMPLE_STORIES[0].text),
  );
  const [credentials, setCredentials] = useState<Credentials>(() => loadCredentials());
  const [saved, setSaved] = useState(true);
  const [activeKey, setActiveKey] = useState<string>(NARRATOR_KEY);
  const [setupOpen, setSetupOpen] = useState(false);
  const [setupProvider, setSetupProvider] = useState<ProviderId>('edge');
  const [generation, setGeneration] = useState<GenerationState>(IDLE_STATE);
  const [take, setTake] = useState<Take | null>(null);
  const [previewingKey, setPreviewingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const takeUrlRef = useRef<string | null>(null);
  const library = useVoiceLibrary(credentials);
  const { play: playPreview } = usePreviewPlayer();

  const { text, settings, cast: castSlots } = project;

  const { cast, segments } = useMemo(() => {
    const result = parseAndCast(text, NARRATOR_ROLE);
    return { cast: result.cast, segments: result.segments };
  }, [text]);

  const arabicText = useMemo(() => textLooksArabic(text), [text]);

  const ready = useMemo(() => {
    const map: Record<ProviderId, boolean> = {
      edge: false,
      azure: false,
      elevenlabs: false,
      local: false,
    };
    for (const id of PROVIDER_ORDER) map[id] = isProviderReady(id, credentials);
    return map;
  }, [credentials]);

  const rows = useMemo<CastRowView[]>(() => {
    return cast.map((member) => {
      const key = member.isNarrator ? NARRATOR_KEY : member.key;
      const slot = castSlots[key];
      if (slot) {
        const voice =
          library.byId.get(voiceKey({ provider: slot.provider, id: slot.voiceId })) ??
          null;
        if (voice) return { member, key, voice, custom: true };
      }

      const gender = ROLES[member.role].gender;
      const narratorVoice = member.isNarrator
        ? library.byId.get(
            voiceKey({
              provider: settings.provider,
              id: settings.defaultVoiceId,
            }),
          )
        : null;

      return {
        member,
        key,
        voice: narratorVoice ?? pickVoiceForGender(library.voices, gender, arabicText),
        custom: false,
      };
    });
  }, [
    cast,
    castSlots,
    library.byId,
    library.voices,
    arabicText,
    settings.provider,
    settings.defaultVoiceId,
  ]);

  const generationCast = useMemo(() => {
    const map: Record<string, CastSlot> = {};
    for (const row of rows) {
      if (!row.voice) continue;
      map[row.key] = {
        voiceId: row.voice.id,
        provider: row.voice.provider,
        rate: null,
        pitch: null,
        styleId: null,
      };
    }
    return map;
  }, [rows]);

  const voiceNames = useMemo(() => {
    const map: Record<string, string> = {};
    for (const row of rows) {
      map[row.key] = row.voice ? row.voice.name : '';
    }
    return map;
  }, [rows]);

  const activeRow = rows.find((row) => row.key === activeKey) ?? rows[0] ?? null;
  const activeVoiceKey = activeRow?.voice ? voiceKey(activeRow.voice) : null;
  const targetName = activeRow?.member.name ?? 'الراوي';

  const player = usePlayer(take?.url ?? null);
  const pausePlayer = player.pause;

  useEffect(() => {
    setSaved(false);
    const timer = window.setTimeout(() => {
      saveProject(project);
      setSaved(true);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [project]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (takeUrlRef.current) URL.revokeObjectURL(takeUrlRef.current);
    },
    [],
  );

  const updateProject = useCallback((patch: Partial<StudioProject>) => {
    setProject((previous) => ({ ...previous, ...patch }));
  }, []);

  const setText = useCallback((value: string) => {
    setProject((previous) => ({
      ...previous,
      text: value.slice(0, MAX_STORY_LENGTH),
    }));
  }, []);

  const setSettings = useCallback(
    (patch: Partial<StudioProject['settings']>) => {
      setProject((previous) => ({
        ...previous,
        settings: { ...previous.settings, ...patch },
      }));
    },
    [],
  );

  const selectVoice = useCallback(
    (voice: VoiceOption) => {
      if (!activeRow) return;
      if (activeRow.member.isNarrator) {
        setProject((previous) => ({
          ...previous,
          settings: {
            ...previous.settings,
            provider: voice.provider,
            defaultVoiceId: voice.id,
          },
        }));
      } else {
        setProject((previous) => ({
          ...previous,
          cast: {
            ...previous.cast,
            [activeRow.key]: {
              voiceId: voice.id,
              provider: voice.provider,
              rate: null,
              pitch: null,
              styleId: null,
            },
          },
        }));
      }
      showToast(`اخترنا «${voice.name}» لـ${activeRow.member.name}.`, 'success');
    },
    [activeRow, showToast],
  );

  const previewVoice = useCallback(
    async (voice: VoiceOption) => {
      if (!isProviderReady(voice.provider, credentials)) {
        setSetupProvider(voice.provider);
        setSetupOpen(true);
        return;
      }

      const key = voiceKey(voice);
      setPreviewingKey(key);
      try {
        const result = await getProvider(voice.provider).synthesize(
          {
            text: sampleTextFor(voice.locale),
            voice,
            rate: 1,
            pitch: 0,
            volume: 1,
            style: null,
          },
          credentials,
        );
        playPreview(result.blob, key);
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : 'تعذّر تشغيل النموذج.',
          'error',
        );
      } finally {
        setPreviewingKey(null);
      }
    },
    [credentials, playPreview, showToast],
  );

  const previewRow = useCallback(
    (key: string) => {
      const row = rows.find((item) => item.key === key);
      if (row?.voice) void previewVoice(row.voice);
    },
    [rows, previewVoice],
  );

  const setCastVoice = useCallback((key: string) => {
    setActiveKey(key);
    document
      .querySelector('.st-card--voices')
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, []);

  const resetCast = useCallback(() => {
    setProject((previous) => ({ ...previous, cast: {} }));
    showToast('أعدنا توزيع الأصوات تلقائيًا حسب الأدوار.', 'success');
  }, [showToast]);

  const openSetup = useCallback((provider: ProviderId = 'edge') => {
    setSetupProvider(provider);
    setSetupOpen(true);
  }, []);

  const applyCredentials = useCallback(
    async (draft: Credentials, provider: ProviderId): Promise<string | null> => {
      const normalized: Credentials = {
        ...draft,
        edgeRelayUrl: normalizeRelayUrl(draft.edgeRelayUrl),
      };

      if (provider === 'local') {
        setCredentials(normalized);
        saveCredentials(normalized);
        library.refresh('local');
        showToast('المحرك المحلي جاهز. نزّله من أول توليد.', 'success');
        return null;
      }

      try {
        const voices = await getProvider(provider).listVoices(normalized);
        if (voices.length === 0) {
          return 'لم نجد أي صوت. تحقق من الرابط أو المفتاح.';
        }
        setCredentials(normalized);
        saveCredentials(normalized);
        showToast(`تم الربط: ${voices.length} صوت متاح الآن.`, 'success');
        return null;
      } catch (error) {
        return error instanceof Error ? error.message : 'تعذّر التحقّق.';
      }
    },
    [library, showToast],
  );

  const generate = useCallback(async () => {
    if (!text.trim()) {
      showToast('اكتب النص أولًا ليولّد الاستوديو التعليق.', 'info');
      return;
    }

    const providers = new Set(
      Object.values(generationCast).map((slot) => slot.provider),
    );
    for (const provider of providers) {
      if (!isProviderReady(provider, credentials)) {
        setNotice('اربط مصدر الأصوات أولًا، ثم اضغط «ولّد» من جديد.');
        openSetup(provider);
        return;
      }
    }

    const missing = rows.find((row) => !row.voice);
    if (missing) {
      showToast(`اختر صوتًا لـ«${missing.member.name}» أولًا.`, 'info');
      setActiveKey(missing.key);
      return;
    }

    if (segments.length === 0) {
      showToast('لم نجد مقاطع في النص. اكتب جملة كاملة.', 'info');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setGeneration({
      phase: 'preparing',
      progress: 0,
      done: 0,
      total: segments.length,
      message: 'نحلّل النص ونوزّع المقاطع…',
      error: null,
    });
    setNotice(null);
    pausePlayer();

    try {
      const result = await generateTake({
        segments,
        cast: generationCast,
        voicesById: library.byId,
        settings,
        credentials,
        signal: controller.signal,
        onProgress: ({ done, total, message, phase }) => {
          setGeneration({
            phase,
            progress: total > 0 ? done / total : 0,
            done,
            total,
            message,
            error: null,
          });
        },
      });

      if (controller.signal.aborted) return;

      const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/gu, '-');
      const next: Take = {
        id: `take-${Date.now()}`,
        createdAt: Date.now(),
        provider: settings.provider,
        duration: result.duration,
        blob: result.blob,
        url: URL.createObjectURL(result.blob),
        cues: result.cues,
        pieces: result.pieces,
        fileName: `voiceover-${stamp}`,
      };

      if (takeUrlRef.current) URL.revokeObjectURL(takeUrlRef.current);
      takeUrlRef.current = next.url;
      setTake(next);
      setGeneration({
        phase: 'done',
        progress: 1,
        done: result.pieces.length,
        total: result.pieces.length,
        message: 'التعليق الصوتي جاهز.',
        error: null,
      });
      showToast(
        `جاهز: ${Math.round(result.duration)} ثانية من الصوت.`,
        'success',
      );
    } catch (error) {
      if (controller.signal.aborted) {
        setGeneration({
          ...IDLE_STATE,
          phase: 'cancelled',
          message: 'أُلغي التوليد.',
        });
        return;
      }
      const message =
        error instanceof Error ? error.message : 'تعذّر توليد الصوت.';
      setGeneration({ ...IDLE_STATE, phase: 'error', error: message });
      showToast(message, 'error');
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, [
    text,
    generationCast,
    credentials,
    rows,
    segments,
    library.byId,
    settings,
    pausePlayer,
    showToast,
    openSetup,
  ]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setGeneration({ ...IDLE_STATE, phase: 'cancelled', message: 'أُلغي التوليد.' });
  }, []);

  const download = useCallback(
    (kind: 'wav' | 'srt' | 'vtt' | 'txt') => {
      if (!take) return;
      const base = take.fileName;
      if (kind === 'wav') {
        downloadBlob(take.blob, `${base}.wav`);
      } else if (kind === 'srt') {
        downloadBlob(
          new Blob([toSrt(take.cues)], { type: 'text/plain;charset=utf-8' }),
          `${base}.srt`,
        );
      } else if (kind === 'vtt') {
        downloadBlob(
          new Blob([toVtt(take.cues)], { type: 'text/plain;charset=utf-8' }),
          `${base}.vtt`,
        );
      } else {
        downloadBlob(
          new Blob([toTranscript(take.cues)], {
            type: 'text/plain;charset=utf-8',
          }),
          `${base}.txt`,
        );
      }
      showToast('بدأ التنزيل.', 'success');
    },
    [take, showToast],
  );

  const loadSample = useCallback(
    (id: string) => {
      const sample = SAMPLE_STORIES.find((item) => item.id === id);
      if (!sample) return;
      setProject((previous) => ({
        ...previous,
        text: sample.text,
        cast: {},
      }));
      setTake(null);
      setGeneration(IDLE_STATE);
      showToast(`حمّلنا «${sample.title}».`, 'success');
      document
        .querySelector('.st-textarea')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    [showToast],
  );

  const clearText = useCallback(() => {
    if (!text.trim()) return;
    if (!window.confirm('هل تريد مسح النص؟ الأصوات والإعدادات ستبقى.')) return;
    setProject((previous) => ({ ...previous, text: '', cast: {} }));
    setTake(null);
    setGeneration(IDLE_STATE);
    showToast('النص فارغ الآن، جاهز لفكرة جديدة.', 'info');
  }, [text, showToast]);

  const pasteText = useCallback(async () => {
    try {
      const clipboard = await navigator.clipboard.readText();
      if (!clipboard.trim()) {
        showToast('الحافظة فارغة.', 'info');
        return;
      }
      setText(clipboard);
      showToast('ألصقنا النص من الحافظة.', 'success');
    } catch {
      showToast('تعذّر الوصول إلى الحافظة. الصق يدويًا.', 'error');
    }
  }, [setText, showToast]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        void generate();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [generate]);

  const characters = text.length;
  const words = countWords(text);
  const seconds = estimateSeconds(text, settings.rate);
  const canGenerate =
    text.trim().length > 0 &&
    segments.length > 0 &&
    rows.every((row) => Boolean(row.voice));

  return {
    project,
    text,
    settings,
    segments,
    rows,
    activeKey: activeRow?.key ?? NARRATOR_KEY,
    activeVoiceKey,
    targetName,
    voiceNames,
    library,
    credentials,
    ready,
    generation,
    take,
    player,
    saved,
    setupOpen,
    setupProvider,
    previewingKey,
    notice,
    characters,
    words,
    seconds,
    canGenerate,
    setText,
    setSettings,
    updateProject,
    selectVoice,
    previewVoice,
    previewRow,
    setCastVoice,
    resetCast,
    openSetup,
    closeSetup: () => setSetupOpen(false),
    applyCredentials,
    generate,
    cancel,
    download,
    loadSample,
    clearText,
    pasteText,
  };
}