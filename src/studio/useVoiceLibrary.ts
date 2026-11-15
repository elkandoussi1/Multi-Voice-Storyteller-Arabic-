import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Credentials, ProviderId, VoiceOption } from './types';
import { credentialFingerprint, getProvider, PROVIDER_ORDER } from './providers';
import { isProviderReady } from './credentials';
import { sortVoices, STATIC_EDGE_VOICES, voiceKey } from './voices';

export interface ProviderStatus {
  loading: boolean;
  error: string | null;
  voices: VoiceOption[];
  /** True once a fetch has completed, even if it failed. */
  touched: boolean;
}

type StatusMap = Record<ProviderId, ProviderStatus>;

function emptyStatus(): ProviderStatus {
  return { loading: false, error: null, voices: [], touched: false };
}

function initialStatus(): StatusMap {
  return {
    edge: emptyStatus(),
    azure: emptyStatus(),
    elevenlabs: emptyStatus(),
    local: emptyStatus(),
  };
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function useVoiceLibrary(credentials: Credentials) {
  const [status, setStatus] = useState<StatusMap>(initialStatus);
  const fingerprint = credentialFingerprint(credentials);

  const load = useCallback(
    async (id: ProviderId) => {
      if (!isProviderReady(id, credentials)) {
        setStatus((previous) => ({
          ...previous,
          [id]: { loading: false, error: null, voices: [], touched: false },
        }));
        return;
      }

      setStatus((previous) => ({
        ...previous,
        [id]: { ...previous[id], loading: true, error: null },
      }));

      try {
        const voices = sortVoices(await getProvider(id).listVoices(credentials));
        setStatus((previous) => ({
          ...previous,
          [id]: { loading: false, error: null, voices, touched: true },
        }));
      } catch (error) {
        setStatus((previous) => ({
          ...previous,
          [id]: {
            loading: false,
            error: messageOf(error),
            voices: previous[id].voices,
            touched: true,
          },
        }));
      }
    },
    // The fingerprint captures every credential change without depending on
    // the object identity, which changes on each render of a parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fingerprint],
  );

  useEffect(() => {
    setStatus(initialStatus());
    void load('edge');
    void load('azure');
    void load('elevenlabs');
  }, [load]);

  const refresh = useCallback(
    (id?: ProviderId) => {
      if (id) {
        void load(id);
        return;
      }
      for (const provider of PROVIDER_ORDER) void load(provider);
    },
    [load],
  );

  const voices = useMemo(() => {
    const merged: VoiceOption[] = [];
    const seen = new Set<string>();
    for (const provider of PROVIDER_ORDER) {
      for (const voice of status[provider].voices) {
        const key = voiceKey(voice);
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(voice);
      }
    }
    if (status.edge.voices.length === 0) {
      for (const voice of STATIC_EDGE_VOICES) {
        const key = voiceKey(voice);
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(voice);
      }
    }
    return merged;
  }, [status]);

  const byId = useMemo(() => {
    const map = new Map<string, VoiceOption>();
    for (const voice of voices) map.set(voiceKey(voice), voice);
    return map;
  }, [voices]);

  return { status, voices, byId, refresh };
}