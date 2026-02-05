export interface Category {
  id: number;
  name: string;
  slug: string;
}

/** 카테고리 선택 타입: 'all' = 전체, 'liked' = 좋아요, number = 특정 카테고리 ID */
export type CategorySelection = 'all' | 'liked' | number;
