import { useCallback, useEffect, useRef, useState } from 'react';

export interface PlayerApi {
  playing: boolean;
  time: number;
  duration: number;
  toggle: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
}

export function usePlayer(src: string | null): PlayerApi {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTime = () => setTime(audio.currentTime);
    const onMeta = () =>
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      setPlaying(false);
      setTime(audio.duration || 0);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('durationchange', onMeta);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('durationchange', onMeta);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeAttribute('src');
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setPlaying(false);
    setTime(0);
    setDuration(0);
    if (src) {
      audio.src = src;
      audio.load();
    } else {
      audio.removeAttribute('src');
      audio.load();
    }
  }, [src]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (audio.paused) {
      void audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [src]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const limit = Number.isFinite(audio.duration) ? audio.duration : seconds;
    audio.currentTime = Math.max(0, Math.min(seconds, limit));
    setTime(audio.currentTime);
  }, []);

  return { playing, time, duration, toggle, pause, seek };
}

/** One shared element for short voice previews, so they never overlap. */
export function usePreviewPlayer() {
  const elementRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const stop = useCallback(() => {
    const audio = elementRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setPlayingId(null);
  }, []);

  const play = useCallback(
    (blob: Blob, id: string) => {
      stop();
      const audio = elementRef.current ?? new Audio();
      elementRef.current = audio;
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      audio.src = url;
      setPlayingId(id);
      audio.onended = () => {
        setPlayingId(null);
        if (urlRef.current === url) {
          URL.revokeObjectURL(url);
          urlRef.current = null;
        }
      };
      void audio.play().catch(() => setPlayingId(null));
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  return { play, stop, playingId };
}