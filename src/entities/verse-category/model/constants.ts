export const LOCKED_SLUGS = [
  'burnout',
  'finance',
  'temptation',
  'patience',
  'anger',
  'hope',
  'sadness',
  'courage',
  'gratitude',
] as const;

export type LockedVerseCategorySlug = (typeof LOCKED_SLUGS)[number];
