import { create } from 'zustand';

import * as repo from '../lib/chatRepository';
import { MESSAGES_PAGE_SIZE } from './constants';
import type { ChatRoom, Message, VerseContext } from './types';

interface ChatState {
  rooms: ChatRoom[];
  roomsMap: Record<string, ChatRoom>;
  activeRoomId: string | null;
  isStreaming: boolean;
  _isHydrated: boolean;
  hasMoreMessages: Record<string, boolean>;
  isLoadingMore: boolean;
  _oldestLoadedSortOrders: Record<string, number>;
  streamingContent: Record<string, string>;
  _pendingVerseContext: VerseContext | null;

  // Hydration
  hydrate: (activeRoomId?: string | null) => void;

  // Room actions
  createRoom: (verseContext?: VerseContext | null) => string;
  setPendingVerseContext: (vc: VerseContext | null) => void;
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

  // Streaming content (separate from rooms to avoid full array copies)
  setStreamingContent: (msgId: string, chunk: string) => void;
  finalizeStreamingContent: (msgId: string) => void;
  getStreamingContent: (msgId: string) => string | undefined;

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

function buildRoomsMap(rooms: ChatRoom[]): Record<string, ChatRoom> {
  const map: Record<string, ChatRoom> = {};
  for (const room of rooms) {
    map[room.id] = room;
  }
  return map;
}

export const useChatStore = create<ChatState>()((set, get) => ({
  rooms: [],
  roomsMap: {},
  activeRoomId: null,
  isStreaming: false,
  _isHydrated: false,
  hasMoreMessages: {},
  isLoadingMore: false,
  _oldestLoadedSortOrders: {},
  streamingContent: {},
  _pendingVerseContext: null,

  setPendingVerseContext: (vc) => set({ _pendingVerseContext: vc }),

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
      roomsMap: buildRoomsMap(rooms),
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

    set((state) => {
      const rooms = [room, ...state.rooms];
      return {
        rooms,
        roomsMap: { ...state.roomsMap, [id]: room },
        activeRoomId: id,
      };
    });
    return id;
  },

  setActiveRoom: (id) => {
    const roomInState = get().roomsMap[id];
    const { messages, oldestSortOrder } = repo.getRecentMessages(id, MESSAGES_PAGE_SIZE);
    const hasMore = (roomInState?.messageCount ?? 0) > messages.length;

    set((state) => {
      const rooms = state.rooms.map((r) => (r.id === id ? { ...r, messages } : r));
      return {
        activeRoomId: id,
        hasMoreMessages: { ...state.hasMoreMessages, [id]: hasMore },
        _oldestLoadedSortOrders:
          oldestSortOrder !== null
            ? { ...state._oldestLoadedSortOrders, [id]: oldestSortOrder }
            : state._oldestLoadedSortOrders,
        rooms,
        roomsMap: buildRoomsMap(rooms),
      };
    });
  },

  deleteRoom: (id) => {
    repo.deleteRoomById(id);

    set((state) => {
      const rooms = state.rooms.filter((r) => r.id !== id);
      const { [id]: _, ...remainingMap } = state.roomsMap;
      return {
        rooms,
        roomsMap: remainingMap,
        activeRoomId: state.activeRoomId === id ? null : state.activeRoomId,
      };
    });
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

      const room = state.roomsMap[roomId];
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

      const updatedRoom = {
        ...room,
        title: newTitle,
        updatedAt: now,
        messages: [...room.messages, msg],
        messageCount: (room.messageCount ?? room.messages.length) + 1,
      };

      return {
        rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
        roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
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

      const room = state.roomsMap[roomId];
      if (!room) return state;

      const sortOrder = room.messageCount ?? room.messages.length;

      // SQLite: insert empty placeholder
      repo.insertMessage(roomId, msg, sortOrder);
      repo.incrementRoomMessageCount(roomId);

      const updatedRoom = {
        ...room,
        updatedAt: now,
        messages: [...room.messages, msg],
        messageCount: (room.messageCount ?? room.messages.length) + 1,
      };

      return {
        rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
        roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
      };
    });
    return msgId;
  },

  // Delegates to streamingContent — avoids copying rooms array per chunk
  appendToAssistantMessage: (id, chunk) => {
    get().setStreamingContent(id, chunk);
  },

  setMessageStatus: (id, status) => {
    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;

      const room = state.roomsMap[roomId];
      if (!room) return state;

      const msg = room.messages.find((m) => m.id === id);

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

      const updatedRoom = {
        ...room,
        messages: room.messages.map((m) => (m.id === id ? { ...m, status } : m)),
      };

      return {
        rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
        roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
      };
    });
  },

  setMessageFeedback: (id, feedback) => {
    repo.updateMessageFeedback(id, feedback ?? null);

    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;
      const room = state.roomsMap[roomId];
      if (!room) return state;

      const updatedRoom = {
        ...room,
        messages: room.messages.map((m) => (m.id === id ? { ...m, feedback } : m)),
      };

      return {
        rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
        roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
      };
    });
  },

  setMessageReported: (id, reported) => {
    repo.updateMessageReported(id, reported);

    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;
      const room = state.roomsMap[roomId];
      if (!room) return state;

      const updatedRoom = {
        ...room,
        messages: room.messages.map((m) => (m.id === id ? { ...m, reported } : m)),
      };

      return {
        rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
        roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
      };
    });
  },

  setMessageErrorCode: (id, errorCode) => {
    repo.updateMessageErrorCode(id, errorCode ?? null);

    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;
      const room = state.roomsMap[roomId];
      if (!room) return state;

      const updatedRoom = {
        ...room,
        messages: room.messages.map((m) => (m.id === id ? { ...m, errorCode } : m)),
      };

      return {
        rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
        roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
      };
    });
  },

  removeMessage: (id) => {
    set((state) => {
      const roomId = state.activeRoomId;
      if (!roomId) return state;

      const room = state.roomsMap[roomId];
      if (!room) return state;

      repo.deleteMessage(id);
      repo.decrementRoomMessageCount(roomId);

      const updatedRoom = {
        ...room,
        messages: room.messages.filter((m) => m.id !== id),
        messageCount: Math.max((room.messageCount ?? room.messages.length) - 1, 0),
      };

      return {
        rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
        roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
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

    set((s) => {
      const room = s.roomsMap[roomId];
      const updatedRoom = room
        ? { ...room, messages: [...olderMsgs, ...room.messages] }
        : undefined;

      return {
        isLoadingMore: false,
        hasMoreMessages: { ...s.hasMoreMessages, [roomId]: olderMsgs.length >= MESSAGES_PAGE_SIZE },
        _oldestLoadedSortOrders:
          newOldest !== null
            ? { ...s._oldestLoadedSortOrders, [roomId]: newOldest }
            : s._oldestLoadedSortOrders,
        rooms: s.rooms.map((r) => (r.id === roomId && updatedRoom ? updatedRoom : r)),
        roomsMap: updatedRoom ? { ...s.roomsMap, [roomId]: updatedRoom } : s.roomsMap,
      };
    });
  },

  setStreaming: (streaming) => set({ isStreaming: streaming }),

  setRoomSummary: (roomId, summary, lastSummarizedIndex) => {
    repo.updateRoomSummary(roomId, summary, lastSummarizedIndex);

    set((state) => {
      const room = state.roomsMap[roomId];
      const updatedRoom = room ? { ...room, summary, lastSummarizedIndex } : undefined;
      return {
        rooms: state.rooms.map((r) => (r.id === roomId && updatedRoom ? updatedRoom : r)),
        roomsMap: updatedRoom ? { ...state.roomsMap, [roomId]: updatedRoom } : state.roomsMap,
      };
    });
  },

  // Streaming content — only updates streamingContent record, not rooms array
  setStreamingContent: (msgId, chunk) =>
    set((state) => ({
      streamingContent: {
        ...state.streamingContent,
        [msgId]: (state.streamingContent[msgId] ?? '') + chunk,
      },
    })),

  finalizeStreamingContent: (msgId) => {
    const state = get();
    const content = state.streamingContent[msgId];
    if (content === undefined) return;

    const roomId = state.activeRoomId;
    if (!roomId) return;

    const room = state.roomsMap[roomId];
    if (!room) return;

    const { [msgId]: _, ...remainingStreaming } = state.streamingContent;

    const updatedRoom = {
      ...room,
      messages: room.messages.map((m) =>
        m.id === msgId ? { ...m, content, status: 'streaming' as const } : m,
      ),
    };

    set({
      streamingContent: remainingStreaming,
      rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
      roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
    });
  },

  getStreamingContent: (msgId) => get().streamingContent[msgId],

  getActiveRoom: () => {
    const { roomsMap, activeRoomId } = get();
    return activeRoomId ? roomsMap[activeRoomId] : undefined;
  },

  getActiveMessages: () => {
    const room = get().getActiveRoom();
    return room?.messages ?? [];
  },
}));
