import { create } from 'zustand';

import * as repo from './chatRepository';
import { MESSAGES_PAGE_SIZE } from './constants';
import type { ChatRoom, Message, VerseContext } from './types';

interface ChatState {
  rooms: ChatRoom[];
  activeRoomId: string | null;
  isStreaming: boolean;
  _isHydrated: boolean;
  hasMoreMessages: Record<string, boolean>;
  isLoadingMore: boolean;
  _oldestLoadedSortOrders: Record<string, number>;

  // Hydration
  hydrate: (activeRoomId?: string | null) => void;

  // Room actions
  createRoom: (verseContext?: VerseContext | null) => string;
  setActiveRoom: (id: string) => void;
  deleteRoom: (id: string) => void;

  // Message actions
  addUserMessage: (content: string) => string;
  addAssistantMessage: () => string;
  appendToAssistantMessage: (id: string, chunk: string) => void;
  setMessageStatus: (id: string, status: Message['status']) => void;
  setMessageFeedback: (id: string, feedback: Message['feedback']) => void;
  setMessageReported: (id: string, reported: boolean) => void;
  setMessageErrorCode: (id: string, errorCode: Message['errorCode']) => void;
  removeMessage: (id: string) => void;

  // Streaming
  setStreaming: (streaming: boolean) => void;

  // Summary
  setRoomSummary: (roomId: string, summary: string, lastSummarizedIndex: number) => void;

  // Pagination
  loadMoreMessages: (roomId: string) => void;

  // Getters
  getActiveRoom: () => ChatRoom | undefined;
  getActiveMessages: () => Message[];
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function generateTitle(content: string): string {
  return content.length > 50 ? content.slice(0, 50) + '…' : content;
}

export const useChatStore = create<ChatState>()((set, get) => ({
  rooms: [],
  activeRoomId: null,
  isStreaming: false,
  _isHydrated: false,
  hasMoreMessages: {},
  isLoadingMore: false,
  _oldestLoadedSortOrders: {},

  hydrate: (restoredActiveRoomId) => {
    if (get()._isHydrated) return;

    const allRooms = repo.getAllRooms();

    let activeId = restoredActiveRoomId ?? null;
    let rooms = allRooms;
    const hasMoreMessages: Record<string, boolean> = {};
    const _oldestLoadedSortOrders: Record<string, number> = {};

    if (activeId) {
      const roomMeta = allRooms.find((r) => r.id === activeId);
      if (roomMeta) {
        const { messages, oldestSortOrder } = repo.getRecentMessages(activeId, MESSAGES_PAGE_SIZE);
        const hasMore = (roomMeta.messageCount ?? 0) > messages.length;
        hasMoreMessages[activeId] = hasMore;
        if (oldestSortOrder !== null) _oldestLoadedSortOrders[activeId] = oldestSortOrder;
        rooms = allRooms.map((r) => (r.id === activeId ? { ...r, messages } : r));
      } else {
        activeId = null;
      }
    }

    set({
      rooms,
      activeRoomId: activeId,
      _isHydrated: true,
      hasMoreMessages,
      _oldestLoadedSortOrders,
    });
  },

  createRoom: (verseContext) => {
    const id = generateId();
    const now = Date.now();
    const room: ChatRoom = {
      id,
      title: '',
      createdAt: now,
      updatedAt: now,
      summary: null,
      lastSummarizedIndex: 0,
      messages: [],
      verseContext: verseContext ?? null,
      messageCount: 0,
    };

    repo.insertRoom(room);

    set((state) => ({
      rooms: [room, ...state.rooms],
      activeRoomId: id,
    }));
    return id;
  },

  setActiveRoom: (id) => {
    const roomInState = get().rooms.find((r) => r.id === id);
    const { messages, oldestSortOrder } = repo.getRecentMessages(id, MESSAGES_PAGE_SIZE);
    const hasMore = (roomInState?.messageCount ?? 0) > messages.length;

    set((state) => ({
      activeRoomId: id,
      hasMoreMessages: { ...state.hasMoreMessages, [id]: hasMore },
      _oldestLoadedSortOrders:
        oldestSortOrder !== null
          ? { ...state._oldestLoadedSortOrders, [id]: oldestSortOrder }
          : state._oldestLoadedSortOrders,
      rooms: state.rooms.map((r) => (r.id === id ? { ...r, messages } : r)),
    }));
  },

  deleteRoom: (id) => {
    repo.deleteRoomById(id);

    set((state) => ({
      rooms: state.rooms.filter((r) => r.id !== id),
      activeRoomId: state.activeRoomId === id ? null : state.activeRoomId,
    }));
  },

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
      const roomId = state.activeRoomId;
      if (!roomId) return state;

      const room = state.rooms.find((r) => r.id === roomId);
      if (!room) return state;

      const isFirstMessage = room.messages.length === 0;
      const newTitle = isFirstMessage ? generateTitle(content) : room.title;
      const sortOrder = room.messageCount ?? room.messages.length;

      // SQLite writes
      repo.insertMessage(roomId, msg, sortOrder);
      repo.incrementRoomMessageCount(roomId);
      repo.updateRoomUpdatedAt(roomId, now);
      if (isFirstMessage) {
        repo.updateRoomTitle(roomId, newTitle, now);
      }

      return {
        rooms: state.rooms.map((r) => {
          if (r.id !== roomId) return r;
          return {
            ...r,
            title: newTitle,
            updatedAt: now,
            messages: [...r.messages, msg],
            messageCount: (r.messageCount ?? r.messages.length) + 1,
          };
        }),
      };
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
      const roomId = state.activeRoomId;
      if (!roomId) return state;

      const room = state.rooms.find((r) => r.id === roomId);
      if (!room) return state;

      const sortOrder = room.messageCount ?? room.messages.length;

      // SQLite: insert empty placeholder
      repo.insertMessage(roomId, msg, sortOrder);
      repo.incrementRoomMessageCount(roomId);

      return {
        rooms: state.rooms.map((r) =>
          r.id === roomId
            ? {
                ...r,
                updatedAt: now,
                messages: [...r.messages, msg],
                messageCount: (r.messageCount ?? r.messages.length) + 1,
              }
            : r,
        ),
      };
    });
    return msgId;
  },

  // In-memory only — no SQLite write during streaming
  appendToAssistantMessage: (id, chunk) =>
    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;

      const roomIdx = state.rooms.findIndex((r) => r.id === roomId);
      if (roomIdx === -1) return state;

      const room = state.rooms[roomIdx];
      const msgIdx = room.messages.findIndex((m) => m.id === id);
      if (msgIdx === -1) return state;

      const msg = room.messages[msgIdx];
      const updatedMsg = { ...msg, content: msg.content + chunk, status: 'streaming' as const };
      const updatedMessages = [...room.messages];
      updatedMessages[msgIdx] = updatedMsg;

      const updatedRooms = [...state.rooms];
      updatedRooms[roomIdx] = { ...room, messages: updatedMessages };

      return { rooms: updatedRooms };
    }),

  setMessageStatus: (id, status) => {
    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;

      const room = state.rooms.find((r) => r.id === roomId);
      const msg = room?.messages.find((m) => m.id === id);

      // Finalize streaming → persist full content to SQLite
      if (msg && (msg.status === 'streaming' || msg.status === 'pending')) {
        if (status === 'sent' || status === 'error' || status === 'interrupted') {
          repo.finalizeMessage(id, msg.content, status);
        } else {
          repo.updateMessageStatus(id, status);
        }
      } else {
        repo.updateMessageStatus(id, status);
      }

      return {
        rooms: state.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                messages: room.messages.map((m) => (m.id === id ? { ...m, status } : m)),
              }
            : room,
        ),
      };
    });
  },

  setMessageFeedback: (id, feedback) => {
    repo.updateMessageFeedback(id, feedback ?? null);

    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;
      return {
        rooms: state.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                messages: room.messages.map((m) => (m.id === id ? { ...m, feedback } : m)),
              }
            : room,
        ),
      };
    });
  },

  setMessageReported: (id, reported) => {
    repo.updateMessageReported(id, reported);

    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;
      return {
        rooms: state.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                messages: room.messages.map((m) => (m.id === id ? { ...m, reported } : m)),
              }
            : room,
        ),
      };
    });
  },

  setMessageErrorCode: (id, errorCode) => {
    repo.updateMessageErrorCode(id, errorCode ?? null);

    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;
      return {
        rooms: state.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                messages: room.messages.map((m) => (m.id === id ? { ...m, errorCode } : m)),
              }
            : room,
        ),
      };
    });
  },

  removeMessage: (id) => {
    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;

      repo.deleteMessage(id);
      repo.decrementRoomMessageCount(roomId);

      return {
        rooms: state.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                messages: room.messages.filter((m) => m.id !== id),
                messageCount: Math.max((room.messageCount ?? room.messages.length) - 1, 0),
              }
            : room,
        ),
      };
    });
  },

  loadMoreMessages: (roomId) => {
    const state = get();
    if (state.isLoadingMore || !state.hasMoreMessages[roomId]) return;
    const oldestSortOrder = state._oldestLoadedSortOrders[roomId];
    if (oldestSortOrder === undefined) return;

    set({ isLoadingMore: true });

    const { messages: olderMsgs, oldestSortOrder: newOldest } = repo.getMessagesBeforeSortOrder(
      roomId,
      oldestSortOrder,
      MESSAGES_PAGE_SIZE,
    );

    set((s) => ({
      isLoadingMore: false,
      hasMoreMessages: { ...s.hasMoreMessages, [roomId]: olderMsgs.length >= MESSAGES_PAGE_SIZE },
      _oldestLoadedSortOrders:
        newOldest !== null
          ? { ...s._oldestLoadedSortOrders, [roomId]: newOldest }
          : s._oldestLoadedSortOrders,
      rooms: s.rooms.map((r) =>
        r.id === roomId ? { ...r, messages: [...olderMsgs, ...r.messages] } : r,
      ),
    }));
  },

  setStreaming: (streaming) => set({ isStreaming: streaming }),

  setRoomSummary: (roomId, summary, lastSummarizedIndex) => {
    repo.updateRoomSummary(roomId, summary, lastSummarizedIndex);

    set((state) => ({
      rooms: state.rooms.map((room) =>
        room.id === roomId ? { ...room, summary, lastSummarizedIndex } : room,
      ),
    }));
  },

  getActiveRoom: () => {
    const { rooms, activeRoomId } = get();
    return rooms.find((r) => r.id === activeRoomId);
  },

  getActiveMessages: () => {
    const room = get().getActiveRoom();
    return room?.messages ?? [];
  },
}));
