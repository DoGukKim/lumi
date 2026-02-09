const VERSE_BASE = ['verses'] as const;

export const verseKeys = {
  all: VERSE_BASE,
  list: (categoryId: number | 'all' | 'liked') => [...VERSE_BASE, 'list', categoryId] as const,
} as const;
