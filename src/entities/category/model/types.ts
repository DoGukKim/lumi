export interface Category {
  id: number;
  name: string;
  slug: string;
}

export type CategorySelection = 'all' | 'liked' | number;
