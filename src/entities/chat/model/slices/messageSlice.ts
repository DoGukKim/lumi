import type { StateCreator } from 'zustand';

import { safeDbWrite } from '@/shared';

import * as repo from '../../api/chatRepository';
import { generateId, generateTitle } from '../../lib';
import {
  type ChatState,
  type MessageSlice,
  patchMessage,
  resolveActiveRoom,
  updateActiveRoomMessages,
  updateRoom,
} from '../helpers';
import type { Message } from '../types';

export const createMessageSlice: StateCreator<ChatState, [], [], MessageSlice> = (set, get) => ({
  addUserMessage: (content) => {
    const msgId = generateId();
    const now = Date.now();
    const msg: Message = {
      id: msgId,
      role: 'user',
      content,
      createdAt: now,
      status: 'sent',
      feedback: null,
    };

    set((state) => {
      const active = resolveActiveRoom(state);
      if (!active) return state;
      const { roomId, room } = active;

      const isFirstMessage = room.messages.length === 0;
      const newTitle = isFirstMessage ? generateTitle(content) : room.title;
      const sortOrder = room.messageCount ?? room.messages.length;

      const write = safeDbWrite(() => {
        repo.insertMessage(roomId, msg, sortOrder);
        repo.incrementRoomMessageCount(roomId);
        repo.updateRoomUpdatedAt(roomId, now);

        if (isFirstMessage) {
          repo.updateRoomTitle(roomId, newTitle, now);
        }
      });

      if (!write.success) return state;

      const updatedRoom = {
        ...room,
        title: newTitle,
        updatedAt: now,
        messages: [...room.messages, msg],
        messageCount: (room.messageCount ?? room.messages.length) + 1,
      };

      return updateRoom(state, roomId, updatedRoom);
    });

    return msgId;
  },

  addAssistantMessage: () => {
    const msgId = generateId();
    const now = Date.now();
    const msg: Message = {
      id: msgId,
      role: 'assistant',
      content: '',
      createdAt: now,
      status: 'pending',
      feedback: null,
    };

    set((state) => {
      const active = resolveActiveRoom(state);
      if (!active) return state;
      const { roomId, room } = active;

      const sortOrder = room.messageCount ?? room.messages.length;

      const write = safeDbWrite(() => {
        repo.insertMessage(roomId, msg, sortOrder);
        repo.incrementRoomMessageCount(roomId);
      });
      if (!write.success) return state;

      const updatedRoom = {
        ...room,
        updatedAt: now,
        messages: [...room.messages, msg],
        messageCount: (room.messageCount ?? room.messages.length) + 1,
      };

      return updateRoom(state, roomId, updatedRoom);
    });

    return msgId;
  },

  updateMessageContent: (msgId, content) => {
    set((state) => updateActiveRoomMessages(state, patchMessage(msgId, { content })));
  },

  setMessageStatus: (id, status) => {
    set((state) => {
      const active = resolveActiveRoom(state);
      if (!active) return state;
      const { room } = active;

      const msg = room.messages.find((m) => m.id === id);

      const write = safeDbWrite(() => {
        if (msg && (msg.status === 'streaming' || msg.status === 'pending')) {
          if (status === 'sent' || status === 'error' || status === 'interrupted') {
            repo.finalizeMessage(id, msg.content, status);
          } else {
            repo.updateMessageStatus(id, status);
          }
        } else {
          repo.updateMessageStatus(id, status);
        }
      });

      if (!write.success) return state;

      return updateActiveRoomMessages(state, patchMessage(id, { status }));
    });
  },

  setMessageFeedback: (id, feedback) => {
    const write = safeDbWrite(() => repo.updateMessageFeedback(id, feedback ?? null));
    if (!write.success) return;

    set((state) => updateActiveRoomMessages(state, patchMessage(id, { feedback })));
  },

  setMessageReported: (id, reported) => {
    const write = safeDbWrite(() => repo.updateMessageReported(id, reported));
    if (!write.success) return;

    set((state) => updateActiveRoomMessages(state, patchMessage(id, { reported })));
  },

  setMessageErrorCode: (id, errorCode) => {
    const write = safeDbWrite(() => repo.updateMessageErrorCode(id, errorCode ?? null));
    if (!write.success) return;

    set((state) => updateActiveRoomMessages(state, patchMessage(id, { errorCode })));
  },

  removeMessage: (id) => {
    set((state) => {
      const active = resolveActiveRoom(state);
      if (!active) return state;
      const { roomId, room } = active;

      const write = safeDbWrite(() => {
        repo.deleteMessage(id);
        repo.decrementRoomMessageCount(roomId);
      });
      if (!write.success) return state;

      const updatedRoom = {
        ...room,
        messages: room.messages.filter((m) => m.id !== id),
        messageCount: Math.max((room.messageCount ?? room.messages.length) - 1, 0),
      };

      return updateRoom(state, roomId, updatedRoom);
    });
  },

  getActiveMessages: () => {
    const room = get().getActiveRoom();
    return room?.messages ?? [];
  },
});
