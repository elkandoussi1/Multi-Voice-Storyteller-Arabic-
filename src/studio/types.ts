export type ProviderId = 'edge' | 'azure' | 'elevenlabs' | 'local';

export type Gender = 'male' | 'female' | 'neutral';

export interface VoiceOption {
  /** Provider specific identifier: an Azure/Edge short name or an ElevenLabs voice id. */
  id: string;
  /** Short display name, e.g. «شاكر» or «Aria». */
  name: string;
  /** BCP-47 locale, lower-case with a dash, e.g. ar-EG. */
  locale: string;
  gender: Gender;
  provider: ProviderId;
  /** Emotion presets the voice can perform, when the provider exposes them. */
  styles?: string[];
  /** Free-form descriptors shown as chips in the voice card. */
  tags?: string[];
  /** True for cloned or paid-only voices. */
  premium?: boolean;
}

export interface Credentials {
  edgeRelayUrl: string;
  azureKey: string;
  azureRegion: string;
  elevenLabsKey: string;
}

export interface CastSlot {
  voiceId: string;
  provider: ProviderId;
  /** Per-speaker prosody; null means "inherit the global value". */
  rate: number | null;
  pitch: number | null;
  styleId: string | null;
}

export interface StudioSettings {
  provider: ProviderId;
  defaultVoiceId: string;
  rate: number;
  pitch: number;
  volume: number;
  styleId: string;
  segmentGapMs: number;
  chunkGapMs: number;
}

export interface SynthRequest {
  text: string;
  voice: VoiceOption;
  /** 0.5 – 2.0, 1 = natural speed. */
  rate: number;
  /** -50 – +50 percent, 0 = natural pitch. */
  pitch: number;
  /** 0 – 1. Only providers that support it apply the value. */
  volume: number;
  /** Provider style preset id, or null for the neutral reading. */
  style: string | null;
  signal?: AbortSignal;
}

export interface SynthResult {
  blob: Blob;
  /** MIME type reported by the provider. */
  mime: string;
  /** Words the provider reports as time aligned, when available. */
  words?: Array<{ text: string; startMs: number; endMs: number }>;
}

export interface ProviderInfo {
  id: ProviderId;
  label: string;
  shortLabel: string;
  description: string;
  /** Needs a key or relay before it can synthesise. */
  requiresSetup: boolean;
  /** Rough quality ranking used to recommend a provider. */
  rank: number;
}

export interface Provider {
  info: ProviderInfo;
  /** Returns every voice the provider currently offers. */
  listVoices(credentials: Credentials): Promise<VoiceOption[]>;
  /** Synthesises one short piece of text. */
  synthesize(
    request: SynthRequest,
    credentials: Credentials,
  ): Promise<SynthResult>;
}

export interface Cue {
  index: number;
  start: number;
  end: number;
  text: string;
  speaker: string;
}

export interface GeneratedPiece {
  segmentId: string;
  speakerKey: string;
  speakerName: string;
  voiceId: string;
  provider: ProviderId;
  start: number;
  end: number;
  text: string;
}

export interface Take {
  id: string;
  createdAt: number;
  provider: ProviderId;
  duration: number;
  blob: Blob;
  url: string;
  cues: Cue[];
  pieces: GeneratedPiece[];
  fileName: string;
}

export interface StudioProject {
  id: string;
  name: string;
  text: string;
  settings: StudioSettings;
  cast: Record<string, CastSlot>;
  updatedAt: number;
}

export type GenerationPhase =
  | 'idle'
  | 'preparing'
  | 'synthesising'
  | 'assembling'
  | 'done'
  | 'error'
  | 'cancelled';

export interface GenerationState {
  phase: GenerationPhase;
  /** 0 – 1 */
  progress: number;
  done: number;
  total: number;
  message: string;
  error: string | null;
}