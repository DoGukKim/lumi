const VERSE_BASE = ['verses'] as const;

export const verseKeys = {
  all: VERSE_BASE,
  list: (categoryId: number | null) => [...VERSE_BASE, 'list', categoryId ?? 'all'] as const,
} as const;
