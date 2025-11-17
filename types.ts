export enum VoiceRole {
  DeepMale = 'Deep Male',
  YoungMan = 'Young Man',
  YoungWoman = 'Young Woman',
  ChildBoy = 'Child Boy',
  ChildGirl = 'Child Girl',
  ElderlyMan = 'Elderly Man',
}

export enum Accent {
  Egyptian = 'Egyptian',
  Saudi = 'Saudi',
}

export enum Style {
  Storytelling = 'Storytelling',
  Mystery = 'Mystery',
  Horror = 'Horror',
}

export interface FormData {
  storyText: string;
  voiceRole: VoiceRole;
  accent: Accent;
  style: Style;
  speakingRate: number;
  pitchLevel: number;
}
