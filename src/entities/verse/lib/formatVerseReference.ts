import type { Verse } from '../model/types';

type ReferenceStyle = 'short' | 'full';

export function formatVerseReference(
  verse: Pick<Verse, 'bookName' | 'chapter' | 'verse'>,
  style: ReferenceStyle = 'short',
): string {
  if (style === 'full') {
    return `${verse.bookName} ${verse.chapter}장 ${verse.verse}절`;
  }
  return `${verse.bookName} ${verse.chapter}:${verse.verse}`;
}
