import type { StateCreator } from 'zustand';

import { safeDbWrite } from '@/shared/lib';

import type { RoomPatch } from '../../api/chatRepository';
import * as repo from '../../api/chatRepository';
import { generateId } from '../../lib/generateId';
import { generateTitle } from '../../lib/generateTitle';
import {
  patchLastMessage,
  patchMessage,
  resolveActiveRoom,
  updateActiveRoomMessages,
  updateRoom,
} from '../stateHelpers';
import type { Message } from '../types';
import type { ChatState } from '../useChatStore';

export interface MessageSlice {
  addUserMessage: (content: string) => void;
  addAssistantMessage: () => string;
  updateMessageContent: (msgId: string, content: string) => void;
  setMessageStatus: (msgId: string, nextStatus: Message['status']) => void;
  setMessageFeedback: (msgId: string, feedback: Message['feedback']) => void;
  setMessageReported: (msgId: string, reported: boolean) => void;
  setMessageErrorCode: (msgId: string, errorCode: Message['errorCode']) => void;
  removeMessage: (msgId: string) => void;
  getActiveRoomMessages: () => Message[];
}

export const createMessageSlice: StateCreator<ChatState, [], [], MessageSlice> = (set, get) => ({
  addUserMessage: (content) => {
    const msgId = generateId();
    const now = Date.now();

    set((state) => {
      const activeRoom = resolveActiveRoom(state);
      if (!activeRoom) return state;
      const { roomId, room } = activeRoom;

      const isFirstMessage = room.totalMessageCount === 0;
      const messageDraft: Omit<Message, 'sortOrder'> = {
        id: msgId,
        role: 'user',
        content,
        createdAt: now,
        status: 'sent',
        feedback: null,
      };
      const nextTitle = isFirstMessage ? generateTitle(content) : room.title;
      const roomPatch: RoomPatch = {
        updatedAt: now,
        title: nextTitle,
      };

      const dbWrite = safeDbWrite(() =>
        repo.insertMsgWithRoomPatch({
          roomId,
          message: messageDraft,
          roomPatch,
        }),
      );

      if (!dbWrite.success) return state;

      const message: Message = { ...messageDraft, sortOrder: dbWrite.result };

      const updatedRoom = {
        ...room,
        title: nextTitle,
        updatedAt: now,
        messages: [...room.messages, message],
        totalMessageCount: room.totalMessageCount + 1,
      };

      return updateRoom(state, roomId, updatedRoom);
    });
  },

  addAssistantMessage: () => {
    const msgId = generateId();
    const now = Date.now();

    set((state) => {
      const activeRoom = resolveActiveRoom(state);
      if (!activeRoom) return state;
      const { roomId, room } = activeRoom;

      const messageDraft: Omit<Message, 'sortOrder'> = {
        id: msgId,
        role: 'assistant',
        content: '',
        createdAt: now,
        status: 'pending',
        feedback: null,
      };

      const dbWrite = safeDbWrite(() =>
        repo.insertMsgWithRoomPatch({
          roomId,
          message: messageDraft,
        }),
      );

      if (!dbWrite.success) return state;

      const message: Message = { ...messageDraft, sortOrder: dbWrite.result };

      const updatedRoom = {
        ...room,
        updatedAt: now,
        messages: [...room.messages, message],
        totalMessageCount: room.totalMessageCount + 1,
      };

      return updateRoom(state, roomId, updatedRoom);
    });

    return msgId;
  },

  updateMessageContent: (msgId, content) => {
    set((state) => updateActiveRoomMessages(state, patchLastMessage(msgId, { content })));
  },

  setMessageStatus: (msgId, nextStatus) => {
    set((state) => {
      const activeRoom = resolveActiveRoom(state);
      if (!activeRoom) return state;
      const { room } = activeRoom;

      const targetMsg = room.messages.find((m) => m.id === msgId);

      const dbWrite = safeDbWrite(() => {
        if (
          targetMsg &&
          (targetMsg.status === 'streaming' || targetMsg.status === 'pending') &&
          (nextStatus === 'sent' || nextStatus === 'error' || nextStatus === 'interrupted')
        ) {
          repo.finalizeMessage(msgId, targetMsg.content, nextStatus);
          return;
        }

        repo.updateMessageStatus(msgId, nextStatus);
      });

      if (!dbWrite.success) return state;

      return updateActiveRoomMessages(state, patchMessage(msgId, { status: nextStatus }));
    });
  },

  setMessageFeedback: (msgId, feedback) => {
    const dbWrite = safeDbWrite(() => repo.updateMessageFeedback(msgId, feedback ?? null));
    if (!dbWrite.success) return;

    set((state) => updateActiveRoomMessages(state, patchMessage(msgId, { feedback })));
  },

  setMessageReported: (msgId, reported) => {
    const dbWrite = safeDbWrite(() => repo.updateMessageReported(msgId, reported));
    if (!dbWrite.success) return;

    set((state) => updateActiveRoomMessages(state, patchMessage(msgId, { reported })));
  },

  setMessageErrorCode: (msgId, errorCode) => {
    const dbWrite = safeDbWrite(() => repo.updateMessageErrorCode(msgId, errorCode ?? null));
    if (!dbWrite.success) return;

    set((state) => updateActiveRoomMessages(state, patchMessage(msgId, { errorCode })));
  },

  removeMessage: (msgId) => {
    set((state) => {
      const activeRoom = resolveActiveRoom(state);
      if (!activeRoom) return state;
      const { roomId, room } = activeRoom;

      const dbWrite = safeDbWrite(() => repo.deleteMsgWithRoomPatch(msgId, roomId));
      if (!dbWrite.success) return state;

      const updatedRoom = {
        ...room,
        messages: room.messages.filter((m) => m.id !== msgId),
        totalMessageCount: Math.max(room.totalMessageCount - 1, 0),
      };

      return updateRoom(state, roomId, updatedRoom);
    });
  },

  getActiveRoomMessages: () => {
    const room = get().getActiveRoom();
    return room?.messages ?? [];
  },
});
