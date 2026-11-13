import { useCallback, useEffect, useRef, useState } from 'react';

export type ToastTone = 'info' | 'success' | 'error';

export interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
}

interface UseToastResult {
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastTone) => void;
  dismissToast: () => void;
}

export function useToast(): UseToastResult {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const counterRef = useRef(0);

  const dismissToast = useCallback(() => {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }
      counterRef.current += 1;
      setToast({ id: counterRef.current, message, tone });
      timerRef.current = window.setTimeout(() => {
        setToast(null);
        timerRef.current = undefined;
      }, 4200);
    },
    [],
  );

  useEffect(
    () => () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  return { toast, showToast, dismissToast };
}
