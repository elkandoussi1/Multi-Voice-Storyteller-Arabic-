import { chunkText } from './scriptParser';
import { buildRoleProfiles } from './voiceCatalog';
import type {
  CastMember,
  PlaybackPlanItem,
  StorySegment,
  StorySettings,
  VoiceRole,
} from '../types';

export function buildPlaybackPlan(params: {
  segments: StorySegment[];
  cast: CastMember[];
  settings: StorySettings;
  voices: SpeechSynthesisVoice[];
}): PlaybackPlanItem[] {
  const { segments, cast, settings, voices } = params;
  const castByKey = new Map(cast.map((member) => [member.key, member]));

  const usedRoles = new Set<VoiceRole>();
  for (const segment of segments) {
    usedRoles.add(
      settings.multiVoice && segment.kind === 'dialogue'
        ? segment.role
        : settings.role,
    );
  }
  usedRoles.add(settings.role);

  const profiles = buildRoleProfiles({
    voices,
    settings,
    roles: Array.from(usedRoles),
  });

  let globalStart = 0;

  return segments.map((segment) => {
    const activeRole =
      settings.multiVoice && segment.kind === 'dialogue'
        ? segment.role
        : settings.role;

    const castMember =
      castByKey.get(segment.speakerKey) ??
      cast.find((member) => member.isNarrator) ??
      cast[0];

    const chunks = chunkText(segment.text).map((chunk) => ({
      ...chunk,
      globalStart: globalStart + chunk.start,
    }));

    const item: PlaybackPlanItem = {
      segment,
      cast: castMember,
      profile:
        profiles.get(activeRole) ??
        profiles.get(settings.role) ?? {
          voice: null,
          voiceURI: null,
          label: 'صوت النظام الافتراضي',
          lang: 'ar',
          rate: 1,
          pitch: 1,
        },
      chunks,
      globalStart,
    };

    globalStart += segment.text.length + 1;
    return item;
  });
}

export function planTotalCharacters(plan: PlaybackPlanItem[]): number {
  return plan.reduce(
    (total, item) =>
      total + item.chunks.reduce((sum, chunk) => sum + chunk.text.length, 0),
    0,
  );
}

export function findPlanIndexBySegmentId(
  plan: PlaybackPlanItem[],
  segmentId: string,
): number {
  return plan.findIndex((item) => item.segment.id === segmentId);
}

export function planDurationSeconds(plan: PlaybackPlanItem[]): number {
  let total = 0;
  for (const item of plan) {
    const words = item.segment.text.trim().split(/\s+/u).filter(Boolean).length;
    total += (words / (150 * item.profile.rate)) * 60;
    total += 0.22;
  }
  return Math.round(total);
}
