import type { Credentials, Provider, ProviderId } from '../types';
import { isProviderReady, normalizeRelayUrl } from '../credentials';
import { azureProvider } from './azure';
import { edgeProvider } from './edge';
import { elevenLabsProvider } from './elevenlabs';
import { localProvider } from './local';

export const PROVIDERS: Record<ProviderId, Provider> = {
  edge: edgeProvider,
  azure: azureProvider,
  elevenlabs: elevenLabsProvider,
  local: localProvider,
};

/** Ordered by recommendation: the free neural relay first. */
export const PROVIDER_ORDER: ProviderId[] = [
  'edge',
  'azure',
  'elevenlabs',
  'local',
];

export function getProvider(id: ProviderId): Provider {
  return PROVIDERS[id];
}

export function providerReady(
  id: ProviderId,
  credentials: Credentials,
): boolean {
  return isProviderReady(id, credentials);
}

/** Identifies a credential set so cached voice lists are invalidated on change. */
export function credentialFingerprint(credentials: Credentials): string {
  return [
    normalizeRelayUrl(credentials.edgeRelayUrl),
    credentials.azureRegion,
    credentials.azureKey.length,
    credentials.elevenLabsKey.length,
  ].join('|');
}

export { edgeProvider, azureProvider, elevenLabsProvider, localProvider };