import type { Credentials, ProviderId } from './types';

const STORAGE_KEY = 'voiceover:credentials:v1';

export const EMPTY_CREDENTIALS: Credentials = {
  edgeRelayUrl: '',
  azureKey: '',
  azureRegion: 'westeurope',
  elevenLabsKey: '',
};

export const AZURE_REGIONS = [
  'westeurope',
  'northeurope',
  'eastus',
  'westus',
  'westus2',
  'eastus2',
  'centralus',
  'southcentralus',
  'canadacentral',
  'brazilsouth',
  'uksouth',
  'francecentral',
  'germanywestcentral',
  'switzerlandnorth',
  'italynorth',
  'spaincentral',
  'polandcentral',
  'swedencentral',
  'norwayeast',
  'uaenorth',
  'southafricanorth',
  'centralindia',
  'southeastasia',
  'eastasia',
  'japaneast',
  'koreacentral',
  'australiaeast',
] as const;

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode or a full quota: the studio still works for this session.
  }
}

export function normalizeRelayUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/u, '');
  if (!trimmed) return '';
  if (/^https?:\/\//iu.test(trimmed)) return trimmed;
  // A worker hostname pasted without a scheme still works.
  return `https://${trimmed}`;
}

export function loadCredentials(): Credentials {
  const raw = safeGet(STORAGE_KEY);
  if (!raw) return { ...EMPTY_CREDENTIALS };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { ...EMPTY_CREDENTIALS };
    }
    const record = parsed as Record<string, unknown>;
    const str = (value: unknown, fallback: string) =>
      typeof value === 'string' ? value : fallback;

    return {
      edgeRelayUrl: normalizeRelayUrl(str(record.edgeRelayUrl, '')),
      azureKey: str(record.azureKey, ''),
      azureRegion: str(record.azureRegion, EMPTY_CREDENTIALS.azureRegion),
      elevenLabsKey: str(record.elevenLabsKey, ''),
    };
  } catch {
    return { ...EMPTY_CREDENTIALS };
  }
}

export function saveCredentials(credentials: Credentials): void {
  safeSet(
    STORAGE_KEY,
    JSON.stringify({ ...credentials, edgeRelayUrl: normalizeRelayUrl(credentials.edgeRelayUrl) }),
  );
}

export function clearCredentials(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

export function isProviderReady(
  provider: ProviderId,
  credentials: Credentials,
): boolean {
  switch (provider) {
    case 'edge':
      return Boolean(normalizeRelayUrl(credentials.edgeRelayUrl));
    case 'azure':
      return Boolean(credentials.azureKey.trim() && credentials.azureRegion.trim());
    case 'elevenlabs':
      return Boolean(credentials.elevenLabsKey.trim());
    case 'local':
      return true;
  }
}

/** Short, non-reversible fingerprint so a saved key can be recognised in the UI. */
export function maskSecret(secret: string): string {
  const trimmed = secret.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 8) return '••••';
  return `${trimmed.slice(0, 4)}…${trimmed.slice(-4)}`;
}