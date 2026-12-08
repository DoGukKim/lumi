import { z } from 'zod';

/**
 * 대화방을 만들 때 함께 저장하는 구절 스냅샷. DB에는 JSON 문자열로 들어간다.
 * 이미 저장된 대화방에는 새 필드가 없으므로, 필드를 추가할 때는 optional로 둔다.
 */
export const VerseContextSchema = z.object({
  bookName: z.string(),
  chapter: z.number(),
  verse: z.number(),
  content: z.string(),
});
export type VerseContext = z.infer<typeof VerseContextSchema>;

export interface RoomSummary {
  text: string;
  /**
   * 요약 처리가 끝난 마지막 메시지의 sortOrder. 이보다 뒤의 sent 메시지만 다음 요약 대상이다.
   * 이 순번 이하가 전부 요약문에 들어 있다는 뜻은 아니다 — 미요약분이 한 번에 요약하는 상한을
   * 넘으면 최근 것만 요약하고 그 이전은 버린 채 경계를 넘긴다.
   */
  lastSortOrder: number;
}

export interface ChatRoom {
  id: string;
  title: string;
  verseContext: VerseContext | null;
  summary: RoomSummary | null;
  totalMessageCount: number;
  createdAt: number;
  updatedAt: number;
}
