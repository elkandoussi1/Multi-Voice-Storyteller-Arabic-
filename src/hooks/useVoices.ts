import { useCallback, useEffect, useRef, useState } from 'react';
import { arabicVoices, isArabicVoice } from '../lib/voiceCatalog';

interface UseVoicesResult {
  voices: SpeechSynthesisVoice[];
  arabic: SpeechSynthesisVoice[];
  supported: boolean;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

function sortVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return [...voices].sort((a, b) => {
    const aArabic = isArabicVoice(a) ? 0 : 1;
    const bArabic = isArabicVoice(b) ? 0 : 1;
    if (aArabic !== bArabic) return aArabic - bArabic;

    const aLocal = a.localService ? 0 : 1;
    const bLocal = b.localService ? 0 : 1;
    if (aLocal !== bLocal) return aLocal - bLocal;

    return a.name.localeCompare(b.name, 'ar');
  });
}

export function useVoices(): UseVoicesResult {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [loading, setLoading] = useState(supported);
  const [error, setError] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const refresh = useCallback(() => {
    if (!supported) return;

    try {
      const next = window.speechSynthesis.getVoices();
      if (next.length > 0) {
        setVoices(sortVoices(next));
        setLoading(false);
        setError(null);
      }
    } catch {
      setError('تعذّر قراءة أصوات الجهاز. جرّب إعادة تحميل الصفحة.');
      setLoading(false);
    }
  }, [supported]);

  useEffect(() => {
    if (!supported) {
      setLoading(false);
      setError(
        'متصفحك لا يدعم النطق الصوتي. جرّب Chrome أو Edge أو Safari الحديث.',
      );
      return;
    }

    const synth = window.speechSynthesis;
    refresh();

    const handleVoicesChanged = () => refresh();
    synth.addEventListener('voiceschanged', handleVoicesChanged);

    // Safari and some Android browsers populate the voice list lazily.
    const checkDelays = [150, 400, 900, 1800, 3200];
    timersRef.current = checkDelays.map((delay) =>
      window.setTimeout(refresh, delay),
    );

    return () => {
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
      timersRef.current = [];
    };
  }, [refresh, supported]);

  useEffect(() => {
    if (!loading) return;
    const timeout = window.setTimeout(() => setLoading(false), 4200);
    return () => window.clearTimeout(timeout);
  }, [loading]);

  return {
    voices,
    arabic: arabicVoices(voices),
    supported,
    loading,
    error,
    refresh,
  };
}
