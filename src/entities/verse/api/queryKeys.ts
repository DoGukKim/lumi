import type { Brand } from '@/shared';

export type CategoryId = Brand<number, 'CategoryId'>;
export type VerseQueryCategory = 'all' | 'liked' | CategoryId;

const VERSE_BASE = ['verses'] as const;

export const verseKeys = {
  all: VERSE_BASE,
  list: (categoryId: VerseQueryCategory) => [...VERSE_BASE, 'list', categoryId] as const,
} as const;
