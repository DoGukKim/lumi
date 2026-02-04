const CATEGORY_BASE = ['categories'] as const;

export const categoryKeys = {
  all: CATEGORY_BASE,
  list: () => [...CATEGORY_BASE, 'list'] as const,
} as const;
