export interface CategoryVerse {
  id: number;
  content: string;
  book_name: string;
  chapter: number;
  verse: number;
  category_ids: number[];
  book_id: number;
}
