import { LOCKED_SLUGS, type LockedVerseCategorySlug } from './constants';

export function isLockedVerseCategory(slug: string): slug is LockedVerseCategorySlug {
  return LOCKED_SLUGS.some((s) => s === slug);
}
