export interface VerseContext {
  bookName: string;
  chapter: number;
  verse: number;
  content: string;
}

export interface RoomSummary {
  text: string;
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
