import { LOCKED_SLUGS } from '../model/constants';

export function isLockedCategory(slug: string): boolean {
  return (LOCKED_SLUGS as readonly string[]).includes(slug);
}
