import { and, desc, eq, lt, sql } from 'drizzle-orm';

import { chatMessages, chatRooms, db } from '@/shared';

import type { ChatRoom, Message, VerseContext } from '../model/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toVerseContextJson(vc: VerseContext | null): string | null {
  return vc ? JSON.stringify(vc) : null;
}

function fromVerseContextJson(json: string | null): VerseContext | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as VerseContext;
  } catch {
    return null;
  }
}

function toMessage(m: {
  id: string;
  role: string;
  content: string;
  createdAt: number;
  status: string;
  feedback: string | null;
  reported: number;
  errorCode: string | null;
}): Message {
  return {
    id: m.id,
    role: m.role as Message['role'],
    content: m.content,
    createdAt: m.createdAt,
    status: m.status as Message['status'],
    feedback: (m.feedback as Message['feedback']) ?? null,
    reported: m.reported === 1,
    errorCode: m.errorCode as Message['errorCode'],
  };
}

// ---------------------------------------------------------------------------
// Room queries
// ---------------------------------------------------------------------------

export function getAllRooms(): ChatRoom[] {
  const rows = db.select().from(chatRooms).orderBy(chatRooms.updatedAt).all();

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    summary: r.summary,
    lastSummarizedIndex: r.lastSummarizedIndex,
    verseContext: fromVerseContextJson(r.verseContextJson),
    messages: [],
    messageCount: r.messageCount,
  }));
}

export function getRoomWithMessages(roomId: string): ChatRoom | undefined {
  const row = db.select().from(chatRooms).where(eq(chatRooms.id, roomId)).get();
  if (!row) return undefined;

  const msgs = db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.roomId, roomId))
    .orderBy(chatMessages.sortOrder)
    .all();

  return {
    id: row.id,
    title: row.title,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    summary: row.summary,
    lastSummarizedIndex: row.lastSummarizedIndex,
    verseContext: fromVerseContextJson(row.verseContextJson),
    messageCount: row.messageCount,
    messages: msgs.map(toMessage),
  };
}

export function getRecentMessages(
  roomId: string,
  limit: number,
): { messages: Message[]; oldestSortOrder: number | null } {
  const rows = db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.roomId, roomId))
    .orderBy(desc(chatMessages.sortOrder))
    .limit(limit)
    .all()
    .reverse();
  return {
    messages: rows.map(toMessage),
    oldestSortOrder: rows.length > 0 ? rows[0].sortOrder : null,
  };
}

export function getMessagesBeforeSortOrder(
  roomId: string,
  beforeSortOrder: number,
  limit: number,
): { messages: Message[]; oldestSortOrder: number | null } {
  const rows = db
    .select()
    .from(chatMessages)
    .where(and(eq(chatMessages.roomId, roomId), lt(chatMessages.sortOrder, beforeSortOrder)))
    .orderBy(desc(chatMessages.sortOrder))
    .limit(limit)
    .all()
    .reverse();
  return {
    messages: rows.map(toMessage),
    oldestSortOrder: rows.length > 0 ? rows[0].sortOrder : null,
  };
}

// ---------------------------------------------------------------------------
// Room mutations
// ---------------------------------------------------------------------------

export function insertRoom(room: ChatRoom): void {
  db.insert(chatRooms)
    .values({
      id: room.id,
      title: room.title,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      summary: room.summary,
      lastSummarizedIndex: room.lastSummarizedIndex,
      verseContextJson: toVerseContextJson(room.verseContext),
      messageCount: room.messages.length,
    })
    .run();
}

export function deleteRoomById(id: string): void {
  db.delete(chatRooms).where(eq(chatRooms.id, id)).run();
}

export function updateRoomTitle(id: string, title: string, updatedAt: number): void {
  db.update(chatRooms).set({ title, updatedAt }).where(eq(chatRooms.id, id)).run();
}

export function updateRoomSummary(id: string, summary: string, lastSummarizedIndex: number): void {
  db.update(chatRooms).set({ summary, lastSummarizedIndex }).where(eq(chatRooms.id, id)).run();
}

export function updateRoomUpdatedAt(id: string, updatedAt: number): void {
  db.update(chatRooms).set({ updatedAt }).where(eq(chatRooms.id, id)).run();
}

export function incrementRoomMessageCount(roomId: string): void {
  db.update(chatRooms)
    .set({ messageCount: sql`${chatRooms.messageCount} + 1` })
    .where(eq(chatRooms.id, roomId))
    .run();
}

export function decrementRoomMessageCount(roomId: string): void {
  db.update(chatRooms)
    .set({ messageCount: sql`MAX(${chatRooms.messageCount} - 1, 0)` })
    .where(eq(chatRooms.id, roomId))
    .run();
}

// ---------------------------------------------------------------------------
// Message mutations
// ---------------------------------------------------------------------------

export function insertMessage(roomId: string, msg: Message, sortOrder: number): void {
  db.insert(chatMessages)
    .values({
      id: msg.id,
      roomId,
      role: msg.role,
      content: msg.content,
      createdAt: msg.createdAt,
      status: msg.status,
      feedback: msg.feedback ?? null,
      reported: msg.reported ? 1 : 0,
      errorCode: msg.errorCode ?? null,
      sortOrder,
    })
    .run();
}

export function finalizeMessage(id: string, content: string, status: string): void {
  db.update(chatMessages).set({ content, status }).where(eq(chatMessages.id, id)).run();
}

export function updateMessageStatus(id: string, status: string): void {
  db.update(chatMessages).set({ status }).where(eq(chatMessages.id, id)).run();
}

export function updateMessageFeedback(id: string, feedback: string | null): void {
  db.update(chatMessages).set({ feedback }).where(eq(chatMessages.id, id)).run();
}

export function updateMessageReported(id: string, reported: boolean): void {
  db.update(chatMessages)
    .set({ reported: reported ? 1 : 0 })
    .where(eq(chatMessages.id, id))
    .run();
}

export function updateMessageErrorCode(id: string, errorCode: string | null): void {
  db.update(chatMessages).set({ errorCode }).where(eq(chatMessages.id, id)).run();
}

export function deleteMessage(id: string): void {
  db.delete(chatMessages).where(eq(chatMessages.id, id)).run();
}

export function deleteAllRooms(): void {
  db.delete(chatMessages).run();
  db.delete(chatRooms).run();
}
