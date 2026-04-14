import { and, desc, eq, lt, sql } from 'drizzle-orm';

import { db } from '@/shared/lib';

import type { ChatRoom, Message, VerseContext } from '../model/types';
import { chatMessages, chatRooms } from './schema';

export interface RoomPatch {
  title?: string;
  updatedAt?: number;
  summary?: string;
  lastSummarizedIndex?: number;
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
  errorCode: 'QUOTA_EXHAUSTED' | 'DAILY_LIMIT' | 'RATE_LIMIT' | 'SERVER_ERROR' | null;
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
    lastSummarizedIndex: row.lastSummarizedIndex,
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
      lastSummarizedIndex: room.lastSummarizedIndex,
      verseContextJson: toVerseContextJson(room.verseContext),
      totalMessageCount: room.messages.length,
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
  if (patch.lastSummarizedIndex !== undefined) set.lastSummarizedIndex = patch.lastSummarizedIndex;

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

export function finalizeMessage(msgId: string, content: string, status: Message['status']): void {
  db.update(chatMessages).set({ content, status }).where(eq(chatMessages.id, msgId)).run();
}

export function updateMessageStatus(id: string, status: Message['status']): void {
  db.update(chatMessages).set({ status }).where(eq(chatMessages.id, id)).run();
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
  message: Message;
  sortOrder: number;
  roomPatch?: RoomPatch;
};

export function insertMsgWithRoomPatch({
  roomId,
  message,
  sortOrder,
  roomPatch,
}: InsertMsgWithRoomPatchParams): void {
  const roomPatchSet = buildRoomPatchSet(roomPatch ?? {}, { incrementMessageCount: true });

  db.transaction((tx) => {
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

    tx.update(chatRooms).set(roomPatchSet).where(eq(chatRooms.id, roomId)).run();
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
