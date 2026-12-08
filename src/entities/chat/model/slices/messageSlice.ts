import type { StateCreator } from 'zustand';

import { safeDbWrite } from '@/shared/lib/database';

import type { RoomPatch } from '../../api/chatRepository';
import * as repo from '../../api/chatRepository';
import { generateId } from '../../lib/generateId';
import { generateTitle } from '../../lib/generateTitle';
import type { FinalMessageStatus, Message, MessageErrorCode } from '../message';
import type { ChatRoom } from '../room';
import {
  EMPTY_MESSAGE_WINDOW,
  MESSAGES_PAGE_SIZE,
  patchMessage,
  resolveActiveRoom,
  selectActiveRoomMessages,
  updateActiveRoomMessages,
  updateRoom,
} from '../stateHelpers';
import type { ChatState } from '../useChatStore';

/** 방에서 지금까지 불러온 메시지 묶음. 메시지는 오래된 것 → 최신 순이다. */
export interface MessageWindow {
  messages: Message[];
  /** DB에 더 오래된 메시지가 남아 있는지 */
  hasMore: boolean;
}

interface FinalizeAssistantMessageParams {
  /** 메시지가 속한 방. 확정 시점에 활성 방이 바뀌었으면 DB에만 저장한다. */
  roomId: string;
  msgId: string;
  content: string;
  status: FinalMessageStatus;
  errorCode: MessageErrorCode | null;
}

export interface MessageSlice {
  /**
   * 활성 방의 메시지 묶음. `activeRoomId`를 바꿀 때 반드시 함께 바꾼다.
   * 다른 방의 메시지는 들고 있지 않고 방을 열 때마다 DB에서 읽는다.
   * 다음 페이지 조회 기준점은 `messages[0].sortOrder`로 계산한다.
   */
  messageWindow: MessageWindow;

  /** @param prompt 화면 표시(content)와 다르게 실제로 보낸 질문 */
  addUserMessage: (content: string, prompt?: string) => void;
  addAssistantMessage: () => string;
  finalizeAssistantMessage: (params: FinalizeAssistantMessageParams) => boolean;
  setMessageFeedback: (msgId: string, feedback: Message['feedback']) => void;
  setMessageReported: (msgId: string, reported: boolean) => void;
  removeMessage: (msgId: string) => void;
  /** 활성 방의 더 오래된 메시지를 한 페이지 불러온다. */
  loadMoreMessages: () => void;
  getActiveRoomMessages: () => Message[];
  /**
   * 아직 요약되지 않은 sent 메시지 중 최근 `limit`개를 오래된 것 → 최신 순으로 돌려준다.
   * 화면에 불러온 범위가 아니라 저장된 이력에서 읽으며, 읽기에 실패하면 예외를 던진다.
   */
  getUnsummarizedMessages: (roomId: string, limit: number) => Message[];
}

export const createMessageSlice: StateCreator<ChatState, [], [], MessageSlice> = (set, get) => ({
  messageWindow: EMPTY_MESSAGE_WINDOW,

  addUserMessage: (content, prompt) => {
    const activeRoom = resolveActiveRoom(get());
    if (!activeRoom) return;
    const { roomId, room } = activeRoom;

    const now = Date.now();
    const isFirstMessage = room.totalMessageCount === 0;
    const messageDraft: Omit<Message, 'sortOrder'> = {
      id: generateId(),
      role: 'user',
      content,
      prompt: prompt !== undefined && prompt !== content ? prompt : null,
      createdAt: now,
      status: 'sent',
      errorCode: null,
      feedback: null,
      reported: false,
    };
    const nextTitle = isFirstMessage ? generateTitle(content) : room.title;
    const roomPatch: RoomPatch = {
      updatedAt: now,
      title: nextTitle,
    };

    const dbWrite = safeDbWrite(() =>
      repo.insertMessage({
        roomId,
        message: messageDraft,
        roomPatch,
      }),
    );
    if (!dbWrite.success) return;

    const message: Message = { ...messageDraft, sortOrder: dbWrite.result };
    const updatedRoom: ChatRoom = {
      ...room,
      title: nextTitle,
      updatedAt: now,
      totalMessageCount: room.totalMessageCount + 1,
    };

    set((state) => ({
      ...updateRoom(state, roomId, updatedRoom),
      ...updateActiveRoomMessages(state, (messages) => [...messages, message]),
    }));
  },

  addAssistantMessage: () => {
    const msgId = generateId();

    const activeRoom = resolveActiveRoom(get());
    if (!activeRoom) return msgId;
    const { roomId, room } = activeRoom;

    const now = Date.now();
    const messageDraft: Omit<Message, 'sortOrder'> = {
      id: msgId,
      role: 'assistant',
      content: '',
      prompt: null,
      createdAt: now,
      status: 'pending',
      errorCode: null,
      feedback: null,
      reported: false,
    };

    const dbWrite = safeDbWrite(() =>
      repo.insertMessage({
        roomId,
        message: messageDraft,
        roomPatch: { updatedAt: now },
      }),
    );
    if (!dbWrite.success) return msgId;

    const message: Message = { ...messageDraft, sortOrder: dbWrite.result };
    const updatedRoom: ChatRoom = {
      ...room,
      updatedAt: now,
      totalMessageCount: room.totalMessageCount + 1,
    };

    set((state) => ({
      ...updateRoom(state, roomId, updatedRoom),
      ...updateActiveRoomMessages(state, (messages) => [...messages, message]),
    }));

    return msgId;
  },

  /**
   * 어시스턴트 메시지의 최종 내용+상태+에러 코드를 SQLite에 확정하는 유일한 커밋 포인트.
   * 쓰기 실패 시 상태를 갱신하지 않고 false를 반환한다.
   */
  finalizeAssistantMessage: ({ roomId, msgId, content, status, errorCode }) => {
    const dbWrite = safeDbWrite(() => repo.finalizeMessage(msgId, content, status, errorCode));
    if (!dbWrite.success) return false;

    set((state) => {
      if (state.activeRoomId !== roomId) return state;
      return updateActiveRoomMessages(state, patchMessage(msgId, { content, status, errorCode }));
    });
    return true;
  },

  setMessageFeedback: (msgId, feedback) => {
    const dbWrite = safeDbWrite(() => repo.updateMessageFeedback(msgId, feedback));
    if (!dbWrite.success) return;

    set((state) => updateActiveRoomMessages(state, patchMessage(msgId, { feedback })));
  },

  setMessageReported: (msgId, reported) => {
    const dbWrite = safeDbWrite(() => repo.updateMessageReported(msgId, reported));
    if (!dbWrite.success) return;

    set((state) => updateActiveRoomMessages(state, patchMessage(msgId, { reported })));
  },

  removeMessage: (msgId) => {
    const activeRoom = resolveActiveRoom(get());
    if (!activeRoom) return;
    const { roomId, room } = activeRoom;

    const dbWrite = safeDbWrite(() => repo.deleteMessage({ roomId, messageId: msgId }));
    if (!dbWrite.success) return;

    const updatedRoom: ChatRoom = {
      ...room,
      totalMessageCount: Math.max(room.totalMessageCount - 1, 0),
    };

    set((state) => ({
      ...updateRoom(state, roomId, updatedRoom),
      ...updateActiveRoomMessages(state, (messages) => messages.filter((m) => m.id !== msgId)),
    }));
  },

  loadMoreMessages: () => {
    const { activeRoomId, messageWindow } = get();
    const cursor = messageWindow.messages[0]?.sortOrder;
    if (!activeRoomId || !messageWindow.hasMore || cursor === undefined) return;

    const olderMessages = repo.getMessagesBeforeSortOrder(activeRoomId, cursor, MESSAGES_PAGE_SIZE);

    set({
      messageWindow: {
        messages: [...olderMessages, ...messageWindow.messages],
        hasMore: olderMessages.length >= MESSAGES_PAGE_SIZE,
      },
    });
  },

  getActiveRoomMessages: () => selectActiveRoomMessages(get()),

  getUnsummarizedMessages: (roomId, limit) => {
    const room = get().roomsMap[roomId];
    if (!room) return [];

    // 요약이 없으면 전부 미요약이다
    const boundary = room.summary?.lastSortOrder ?? -1;
    return repo.getRecentSentMessagesAfter(roomId, boundary, limit);
  },
});
