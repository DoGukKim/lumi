import { LOCKED_SLUGS } from './constants';

export function isLockedVerseCategory(slug: string): boolean {
  return (LOCKED_SLUGS as readonly string[]).includes(slug);
}
