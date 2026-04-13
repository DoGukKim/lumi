const VERSE_CATEGORY_BASE = ['verse-categories'] as const;

export const verseCategoryKeys = {
  all: VERSE_CATEGORY_BASE,
  list: () => [...VERSE_CATEGORY_BASE, 'list'] as const,
} as const;
