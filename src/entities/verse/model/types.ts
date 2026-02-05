export interface CategoryVerse {
  id: number;
  content: string;
  book_name: string;
  chapter: number;
  verse: number;
  category_ids: number[];
  book_id: number;
}

/** 카테고리 선택 타입 */
export type CategorySelection =
  | { type: 'all' }
  | { type: 'liked' }
  | { type: 'category'; id: number };
