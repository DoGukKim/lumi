import type { StateCreator } from 'zustand';

import { safeDbWrite } from '@/shared/lib/database';

import type { RoomPatch } from '../../api/chatRepository';
import * as repo from '../../api/chatRepository';
import { generateId } from '../../lib/generateId';
import { generateTitle } from '../../lib/generateTitle';
import type { FinalMessageStatus, Message, MessageErrorCode } from '../message';
import type { ChatRoom } from '../room';
import {
  MESSAGES_PAGE_SIZE,
  patchMessage,
  resolveActiveRoom,
  selectActiveRoomMessages,
  updateActiveRoomMessages,
  updateLoadedRoomMessages,
  updateMessageWindow,
  updateRoom,
  updateWindowMessages,
} from '../stateHelpers';
import type { ChatState } from '../useChatStore';

/** 방에서 지금까지 불러온 메시지 묶음. 메시지는 오래된 것 → 최신 순이다. */
export interface MessageWindow {
  messages: Message[];
  /** DB에 더 오래된 메시지가 남아 있는지 */
  hasMore: boolean;
}

interface FinalizeAssistantMessageParams {
  /** 메시지가 속한 방. 확정 시점에 활성 방이 바뀌었어도 이 방의 메시지를 갱신한다. */
  roomId: string;
  msgId: string;
  content: string;
  status: FinalMessageStatus;
  errorCode: MessageErrorCode | null;
}

export interface MessageSlice {
  /** 방별 메시지 묶음. 다음 페이지 조회 기준점은 `messages[0].sortOrder`로 계산한다. */
  messageWindows: Record<string, MessageWindow>;

  /** @param prompt 화면 표시(content)와 다르게 실제로 보낸 질문 */
  addUserMessage: (content: string, prompt?: string) => void;
  addAssistantMessage: () => string;
  finalizeAssistantMessage: (params: FinalizeAssistantMessageParams) => boolean;
  setMessageFeedback: (msgId: string, feedback: Message['feedback']) => void;
  setMessageReported: (msgId: string, reported: boolean) => void;
  removeMessage: (msgId: string) => void;
  loadMoreMessages: (roomId: string) => void;
  getActiveRoomMessages: () => Message[];
}

export const createMessageSlice: StateCreator<ChatState, [], [], MessageSlice> = (set, get) => ({
  messageWindows: {},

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
      ...updateWindowMessages(state, roomId, (messages) => [...messages, message]),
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
      ...updateWindowMessages(state, roomId, (messages) => [...messages, message]),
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

    set((state) =>
      updateLoadedRoomMessages(state, roomId, patchMessage(msgId, { content, status, errorCode })),
    );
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
      ...updateWindowMessages(state, roomId, (messages) => messages.filter((m) => m.id !== msgId)),
    }));
  },

  loadMoreMessages: (roomId) => {
    const messageWindow = get().messageWindows[roomId];
    const cursor = messageWindow?.messages[0]?.sortOrder;
    if (!messageWindow?.hasMore || cursor === undefined) return;

    const olderMessages = repo.getMessagesBeforeSortOrder(roomId, cursor, MESSAGES_PAGE_SIZE);

    set((state) => {
      const current = state.messageWindows[roomId];
      if (!current) return state;

      return updateMessageWindow(state, roomId, {
        messages: [...olderMessages, ...current.messages],
        hasMore: olderMessages.length >= MESSAGES_PAGE_SIZE,
      });
    });
  },

  getActiveRoomMessages: () => selectActiveRoomMessages(get()),
});
