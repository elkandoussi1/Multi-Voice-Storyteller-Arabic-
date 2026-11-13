export type VoiceRole =
  | 'deepMale'
  | 'elderlyMan'
  | 'youngMan'
  | 'youngWoman'
  | 'elderlyWoman'
  | 'childBoy'
  | 'childGirl';

export type AccentId =
  | 'msa'
  | 'egyptian'
  | 'saudi'
  | 'gulf'
  | 'levantine'
  | 'maghrebi'
  | 'iraqi'
  | 'sudanese';

export type StyleId =
  | 'storytelling'
  | 'mystery'
  | 'horror'
  | 'comedy'
  | 'educational';

export interface RoleDefinition {
  id: VoiceRole;
  label: string;
  shortLabel: string;
  description: string;
  emoji: string;
  /** Multiplier applied to the browser voice pitch (1 = unchanged). */
  pitch: number;
  /** Multiplier applied to the browser voice rate (1 = unchanged). */
  rate: number;
  gender: 'male' | 'female';
}

export interface AccentDefinition {
  id: AccentId;
  label: string;
  shortLabel: string;
  emoji: string;
  /** BCP-47 language tags, lower-case, most specific first. */
  langs: string[];
}

export interface StyleDefinition {
  id: StyleId;
  label: string;
  description: string;
  emoji: string;
  rate: number;
  /** Pitch offset in semitones. */
  pitch: number;
}

export interface StorySettings {
  role: VoiceRole;
  accent: AccentId;
  style: StyleId;
  rate: number;
  pitch: number;
  volume: number;
  multiVoice: boolean;
  autoScroll: boolean;
}

export type SegmentKind = 'narration' | 'dialogue';

export interface StorySegment {
  id: string;
  text: string;
  kind: SegmentKind;
  /** Stable key used to look up the cast member. */
  speakerKey: string;
  /** Display name, e.g. الراوي or سلمى. */
  speakerName: string;
  role: VoiceRole;
}

export interface SpeakerInfo {
  key: string;
  name: string;
  role: VoiceRole;
  colorIndex: number;
  kind: SegmentKind;
  lineCount: number;
  sample: string;
}

export interface ParsedStory {
  segments: StorySegment[];
  speakers: SpeakerInfo[];
}

export interface CastMember extends SpeakerInfo {
  isNarrator: boolean;
}

export interface SpeechChunk {
  text: string;
  /** Character offset inside the segment text. */
  start: number;
  end: number;
  /** Cumulative character offset across the whole playback plan. */
  globalStart: number;
}

export interface VoiceProfile {
  voice: SpeechSynthesisVoice | null;
  voiceURI: string | null;
  label: string;
  lang: string;
  rate: number;
  pitch: number;
}

export interface PlaybackPlanItem {
  segment: StorySegment;
  cast: CastMember;
  profile: VoiceProfile;
  chunks: SpeechChunk[];
  /** Cumulative character offset of this segment in the plan. */
  globalStart: number;
}

export type SpeechStatus = 'idle' | 'playing' | 'paused' | 'error';

export interface CurrentSpeechPosition {
  segmentId: string;
  chunkIndex: number;
  planIndex: number;
  chunk: SpeechChunk;
}

export interface ExportProgress {
  phase: 'download' | 'synthesize' | 'process' | 'done';
  percent: number;
  message: string;
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}
