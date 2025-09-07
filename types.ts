
export enum Step {
  CORE_PHILOSOPHY = 'CORE_PHILOSOPHY',
  NAMING = 'NAMING',
  LOGO_GENERATION = 'LOGO_GENERATION',
  BUILDING = 'BUILDING',
  RESULT = 'RESULT',
}

export interface StepConfig {
  id: Step;
  title: string;
}

export interface BuildKit {
  manifest: string;
  readme: string;
}

export interface DistroDetails {
  philosophy: string;
  name: string;
  tagline: string;
  description: string;
  logoUrl: string;
  bootMessage: string;
  buildKit?: BuildKit;
}
