import { and, desc, eq, inArray, lt, sql } from 'drizzle-orm';

import { db } from '@/shared/lib';

import type { ChatRoom, Message, VerseContext } from '../model/types';
import { chatMessages, chatRooms } from './schema';

export interface RoomPatch {
  title?: string;
  updatedAt?: number;
  summary?: string;
  lastSummarizedSortOrder?: number;
}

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
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  status: 'pending' | 'streaming' | 'sent' | 'error' | 'interrupted';
  feedback: 'like' | 'dislike' | null;
  reported: number;
  errorCode:
    | 'DEVICE_VERIFICATION_FAILED'
    | 'FREE_QUOTA_EXHAUSTED'
    | 'PREMIUM_DAILY_LIMIT'
    | 'RATE_LIMIT'
    | 'SERVER_ERROR'
    | null;
  sortOrder: number;
}): Message {
  return {
    id: m.id,
    role: m.role,
    content: m.content,
    createdAt: m.createdAt,
    status: m.status,
    feedback: m.feedback ?? null,
    reported: m.reported === 1,
    errorCode: m.errorCode ?? undefined,
    sortOrder: m.sortOrder,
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
    lastSummarizedSortOrder: r.lastSummarizedSortOrder,
    verseContext: fromVerseContextJson(r.verseContextJson),
    messages: [],
    totalMessageCount: r.totalMessageCount,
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
    lastSummarizedSortOrder: row.lastSummarizedSortOrder,
    verseContext: fromVerseContextJson(row.verseContextJson),
    totalMessageCount: row.totalMessageCount,
    messages: msgs.map(toMessage),
  };
}

export function getRecentMessages(
  roomId: string,
  limit: number,
): { messages: Message[]; earliestSortOrder: number | null } {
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
    earliestSortOrder: rows.length > 0 ? rows[0].sortOrder : null,
  };
}

export function getMessagesBeforeSortOrder(
  roomId: string,
  beforeSortOrder: number,
  limit: number,
): { messages: Message[]; earliestSortOrder: number | null } {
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
    earliestSortOrder: rows.length > 0 ? rows[0].sortOrder : null,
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
      lastSummarizedSortOrder: room.lastSummarizedSortOrder,
      verseContextJson: toVerseContextJson(room.verseContext),
      totalMessageCount: room.messages.length,
      nextSortOrder: room.messages.length,
    })
    .run();
}

export function deleteRoomById(id: string): void {
  db.delete(chatRooms).where(eq(chatRooms.id, id)).run();
}

interface BuildRoomPatchSetOptions {
  incrementMessageCount?: boolean;
}

function buildRoomPatchSet(
  patch: RoomPatch,
  options: BuildRoomPatchSetOptions = {},
): Record<string, unknown> {
  const set: Record<string, unknown> = {};

  if (patch.title !== undefined) set.title = patch.title;
  if (patch.updatedAt !== undefined) set.updatedAt = patch.updatedAt;
  if (patch.summary !== undefined) set.summary = patch.summary;
  if (patch.lastSummarizedSortOrder !== undefined)
    set.lastSummarizedSortOrder = patch.lastSummarizedSortOrder;

  if (options.incrementMessageCount) {
    set.totalMessageCount = sql`${chatRooms.totalMessageCount} + 1`;
  }

  return set;
}

export function patchRoom(roomId: string, patch: RoomPatch): void {
  const set = buildRoomPatchSet(patch);
  if (Object.keys(set).length === 0) return;

  db.update(chatRooms)
    .set(set as typeof chatRooms.$inferInsert)
    .where(eq(chatRooms.id, roomId))
    .run();
}

// ---------------------------------------------------------------------------
// Message mutations
// ---------------------------------------------------------------------------

export function finalizeMessage(msgId: string, content: string, status: Message['status']): void {
  db.update(chatMessages).set({ content, status }).where(eq(chatMessages.id, msgId)).run();
}

/**
 * 앱 부팅 시점에는 살아있는 스트림이 없으므로, 이전 세션(크래시·강제 종료)이
 * 남긴 미확정(pending/streaming) 메시지를 interrupted로 정리한다.
 */
export function markUnfinishedMessagesInterrupted(): void {
  db.update(chatMessages)
    .set({ status: 'interrupted' })
    .where(inArray(chatMessages.status, ['pending', 'streaming']))
    .run();
}

export function updateMessageFeedback(id: string, feedback: Message['feedback']): void {
  db.update(chatMessages).set({ feedback }).where(eq(chatMessages.id, id)).run();
}

export function updateMessageReported(id: string, reported: boolean): void {
  db.update(chatMessages)
    .set({ reported: reported ? 1 : 0 })
    .where(eq(chatMessages.id, id))
    .run();
}

export function updateMessageErrorCode(
  id: string,
  errorCode: NonNullable<Message['errorCode']> | null,
): void {
  db.update(chatMessages).set({ errorCode }).where(eq(chatMessages.id, id)).run();
}

export function deleteMessage(id: string): void {
  db.delete(chatMessages).where(eq(chatMessages.id, id)).run();
}

export function deleteAllRooms(): void {
  db.delete(chatMessages).run();
  db.delete(chatRooms).run();
}

type InsertMsgWithRoomPatchParams = {
  roomId: string;
  message: Omit<Message, 'sortOrder'>;
  roomPatch?: RoomPatch;
};

/**
 * 메시지 insert와 room 패치를 한 트랜잭션으로 처리하고, 발급된 sortOrder를 반환.
 * sortOrder는 room의 nextSortOrder 카운터에서 발급 — 삭제와 무관하게 단조 증가하며 재사용되지 않음.
 */
export function insertMsgWithRoomPatch({
  roomId,
  message,
  roomPatch,
}: InsertMsgWithRoomPatchParams): number {
  const roomPatchSet = buildRoomPatchSet(roomPatch ?? {}, { incrementMessageCount: true });

  return db.transaction((tx) => {
    const room = tx
      .select({ nextSortOrder: chatRooms.nextSortOrder })
      .from(chatRooms)
      .where(eq(chatRooms.id, roomId))
      .get();
    if (!room) throw new Error(`[chatRepository] room not found: ${roomId}`);

    const sortOrder = room.nextSortOrder;

    tx.insert(chatMessages)
      .values({
        id: message.id,
        roomId,
        role: message.role,
        content: message.content,
        createdAt: message.createdAt,
        status: message.status,
        feedback: message.feedback ?? null,
        reported: message.reported ? 1 : 0,
        errorCode: message.errorCode ?? null,
        sortOrder,
      })
      .run();

    tx.update(chatRooms)
      .set({ ...roomPatchSet, nextSortOrder: sortOrder + 1 })
      .where(eq(chatRooms.id, roomId))
      .run();

    return sortOrder;
  });
}

export function deleteMsgWithRoomPatch(messageId: string, roomId: string): void {
  db.transaction((tx) => {
    tx.delete(chatMessages).where(eq(chatMessages.id, messageId)).run();

    tx.update(chatRooms)
      .set({ totalMessageCount: sql`MAX(${chatRooms.totalMessageCount} - 1, 0)` })
      .where(eq(chatRooms.id, roomId))
      .run();
  });
}
