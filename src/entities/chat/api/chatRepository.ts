import { and, desc, eq, gt, lt, notInArray, sql } from 'drizzle-orm';
import type { SQLiteUpdateSetSource } from 'drizzle-orm/sqlite-core';

import { db } from '@/shared/lib/database';
import { Logger } from '@/shared/lib/logger';

import {
  FINAL_MESSAGE_STATUSES,
  type FinalMessageStatus,
  type Message,
  type MessageErrorCode,
} from '../model/message';
import {
  type ChatRoom,
  type RoomSummary,
  type VerseContext,
  VerseContextSchema,
} from '../model/room';
import { chatMessages, chatRooms } from './schema';

export interface RoomPatch {
  title?: string;
  updatedAt?: number;
}

// ---------------------------------------------------------------------------
// 헬퍼
// ---------------------------------------------------------------------------

function toVerseContextJson(vc: VerseContext | null): string | null {
  return vc ? JSON.stringify(vc) : null;
}

function fromVerseContextJson(json: string | null): VerseContext | null {
  if (!json) return null;
  try {
    return VerseContextSchema.parse(JSON.parse(json));
  } catch (error) {
    Logger.warn('[Chat] Verse context restore failed:', error);
    return null;
  }
}

function toMessage(row: typeof chatMessages.$inferSelect): Message {
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    prompt: row.prompt,
    createdAt: row.createdAt,
    status: row.status,
    feedback: row.feedback,
    reported: row.reported === 1,
    errorCode: row.errorCode,
    sortOrder: row.sortOrder,
  };
}

// ---------------------------------------------------------------------------
// 대화방 조회
// ---------------------------------------------------------------------------

function toChatRoom(row: typeof chatRooms.$inferSelect): ChatRoom {
  return {
    id: row.id,
    title: row.title,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    summary:
      row.summary === null
        ? null
        : { text: row.summary, lastSortOrder: row.lastSummarizedSortOrder },
    verseContext: fromVerseContextJson(row.verseContextJson),
    totalMessageCount: row.totalMessageCount,
  };
}

export function getAllRooms(): ChatRoom[] {
  return db.select().from(chatRooms).orderBy(chatRooms.updatedAt).all().map(toChatRoom);
}

/** 최근 메시지를 오래된 것 → 최신 순으로 반환한다. */
export function getRecentMessages(roomId: string, limit: number): Message[] {
  return db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.roomId, roomId))
    .orderBy(desc(chatMessages.sortOrder))
    .limit(limit)
    .all()
    .reverse()
    .map(toMessage);
}

/** `beforeSortOrder`보다 오래된 메시지를 오래된 것 → 최신 순으로 반환한다. */
export function getMessagesBeforeSortOrder(
  roomId: string,
  beforeSortOrder: number,
  limit: number,
): Message[] {
  return db
    .select()
    .from(chatMessages)
    .where(and(eq(chatMessages.roomId, roomId), lt(chatMessages.sortOrder, beforeSortOrder)))
    .orderBy(desc(chatMessages.sortOrder))
    .limit(limit)
    .all()
    .reverse()
    .map(toMessage);
}

/**
 * `afterSortOrder`보다 뒤에 있는 sent 메시지 중 최근 `limit`개를 오래된 것 → 최신 순으로 반환한다.
 * 화면에 불러온 범위와 무관하게 저장된 이력 전체에서 찾는다.
 */
export function getRecentSentMessagesAfter(
  roomId: string,
  afterSortOrder: number,
  limit: number,
): Message[] {
  return db
    .select()
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.roomId, roomId),
        eq(chatMessages.status, 'sent'),
        gt(chatMessages.sortOrder, afterSortOrder),
      ),
    )
    .orderBy(desc(chatMessages.sortOrder))
    .limit(limit)
    .all()
    .reverse()
    .map(toMessage);
}

// ---------------------------------------------------------------------------
// 대화방 변경
// ---------------------------------------------------------------------------

/** 빈 대화방을 추가한다. 요약과 메시지 카운터는 DB 기본값(null, 0)으로 시작한다. */
export function insertRoom(
  room: Pick<ChatRoom, 'id' | 'title' | 'verseContext' | 'createdAt' | 'updatedAt'>,
): void {
  db.insert(chatRooms)
    .values({
      id: room.id,
      title: room.title,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      verseContextJson: toVerseContextJson(room.verseContext),
    })
    .run();
}

export function deleteRoom(roomId: string): void {
  db.delete(chatRooms).where(eq(chatRooms.id, roomId)).run();
}

interface BuildRoomPatchSetOptions {
  incrementMessageCount?: boolean;
}

function buildRoomPatchSet(
  patch: RoomPatch,
  options: BuildRoomPatchSetOptions = {},
): SQLiteUpdateSetSource<typeof chatRooms> {
  const set: SQLiteUpdateSetSource<typeof chatRooms> = {};

  if (patch.title !== undefined) set.title = patch.title;
  if (patch.updatedAt !== undefined) set.updatedAt = patch.updatedAt;

  if (options.incrementMessageCount) {
    set.totalMessageCount = sql`${chatRooms.totalMessageCount} + 1`;
  }

  return set;
}

/**
 * 방의 요약 경계가 `expectedLastSortOrder`(요약이 없으면 null)와 같을 때만 요약문과 경계를 함께 바꾼다.
 * 요약 요청이 진행되는 동안 다른 요청이 먼저 저장했으면 경계가 달라져 있으므로, 늦게 도착한 결과가
 * 최신 요약을 덮어쓰지 않는다. 바꿨으면 true, 경계가 달라졌거나 방이 없으면 false를 반환한다.
 */
export function replaceRoomSummary(
  roomId: string,
  expectedLastSortOrder: number | null,
  summary: RoomSummary,
): boolean {
  return db.transaction((tx) => {
    const room = tx
      .select({
        summary: chatRooms.summary,
        lastSummarizedSortOrder: chatRooms.lastSummarizedSortOrder,
      })
      .from(chatRooms)
      .where(eq(chatRooms.id, roomId))
      .get();
    if (!room) return false;

    const currentLastSortOrder = room.summary === null ? null : room.lastSummarizedSortOrder;
    if (currentLastSortOrder !== expectedLastSortOrder) return false;

    tx.update(chatRooms)
      .set({ summary: summary.text, lastSummarizedSortOrder: summary.lastSortOrder })
      .where(eq(chatRooms.id, roomId))
      .run();

    return true;
  });
}

// ---------------------------------------------------------------------------
// 메시지 변경
// ---------------------------------------------------------------------------

/** 메시지의 최종 내용·상태·에러 코드를 한 번의 쓰기로 확정한다. */
export function finalizeMessage(
  messageId: string,
  content: string,
  status: FinalMessageStatus,
  errorCode: MessageErrorCode | null,
): void {
  db.update(chatMessages)
    .set({ content, status, errorCode })
    .where(eq(chatMessages.id, messageId))
    .run();
}

/**
 * 앱 부팅 시점에는 살아있는 스트림이 없으므로, 이전 세션(크래시·강제 종료)이
 * 남긴 미확정 메시지를 interrupted로 정리한다.
 * 확정 상태가 아닌 행을 모두 대상으로 해서, 구버전이 남긴 'streaming' 행도 함께 정리된다.
 */
export function markUnfinishedMessagesInterrupted(): void {
  db.update(chatMessages)
    .set({ status: 'interrupted' })
    .where(notInArray(chatMessages.status, [...FINAL_MESSAGE_STATUSES]))
    .run();
}

export function updateMessageFeedback(messageId: string, feedback: Message['feedback']): void {
  db.update(chatMessages).set({ feedback }).where(eq(chatMessages.id, messageId)).run();
}

export function updateMessageReported(messageId: string, reported: boolean): void {
  db.update(chatMessages)
    .set({ reported: reported ? 1 : 0 })
    .where(eq(chatMessages.id, messageId))
    .run();
}

export function deleteAllRooms(): void {
  db.delete(chatMessages).run();
  db.delete(chatRooms).run();
}

interface InsertMessageParams {
  roomId: string;
  message: Omit<Message, 'sortOrder'>;
  roomPatch?: RoomPatch;
}

/**
 * 메시지를 추가하고 발급된 sortOrder를 반환.
 * room 카운터(nextSortOrder·totalMessageCount) 갱신과 선택적 roomPatch를 한 트랜잭션으로 처리한다.
 * sortOrder는 room의 nextSortOrder 카운터에서 발급 — 삭제와 무관하게 단조 증가하며 재사용되지 않음.
 */
export function insertMessage({ roomId, message, roomPatch }: InsertMessageParams): number {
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
        prompt: message.prompt,
        createdAt: message.createdAt,
        status: message.status,
        feedback: message.feedback,
        reported: message.reported ? 1 : 0,
        errorCode: message.errorCode,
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

interface DeleteMessageParams {
  roomId: string;
  messageId: string;
}

/** 메시지를 삭제하고 room의 totalMessageCount를 한 트랜잭션으로 차감한다. */
export function deleteMessage({ roomId, messageId }: DeleteMessageParams): void {
  db.transaction((tx) => {
    tx.delete(chatMessages).where(eq(chatMessages.id, messageId)).run();

    tx.update(chatRooms)
      .set({ totalMessageCount: sql`MAX(${chatRooms.totalMessageCount} - 1, 0)` })
      .where(eq(chatRooms.id, roomId))
      .run();
  });
}
