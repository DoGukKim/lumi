import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ChatRoom, Message, VerseContext } from './types';

interface ChatState {
  rooms: ChatRoom[];
  activeRoomId: string | null;
  isStreaming: boolean;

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

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      rooms: [],
      activeRoomId: null,
      isStreaming: false,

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
        };
        set((state) => ({
          rooms: [room, ...state.rooms],
          activeRoomId: id,
        }));
        return id;
      },

      setActiveRoom: (id) => set({ activeRoomId: id }),

      deleteRoom: (id) =>
        set((state) => ({
          rooms: state.rooms.filter((r) => r.id !== id),
          activeRoomId: state.activeRoomId === id ? null : state.activeRoomId,
        })),

      addUserMessage: (content) => {
        const msgId = generateId();
        const msg: Message = {
          id: msgId,
          role: 'user',
          content,
          createdAt: Date.now(),
          status: 'sent',
          feedback: null,
        };
        set((state) => {
          const roomId = state.activeRoomId;
          if (!roomId) return state;
          return {
            rooms: state.rooms.map((room) => {
              if (room.id !== roomId) return room;
              const isFirstMessage = room.messages.length === 0;
              return {
                ...room,
                title: isFirstMessage ? generateTitle(content) : room.title,
                updatedAt: Date.now(),
                messages: [...room.messages, msg],
              };
            }),
          };
        });
        return msgId;
      },

      addAssistantMessage: () => {
        const msgId = generateId();
        const msg: Message = {
          id: msgId,
          role: 'assistant',
          content: '',
          createdAt: Date.now(),
          status: 'pending',
          feedback: null,
        };
        set((state) => {
          const roomId = state.activeRoomId;
          if (!roomId) return state;
          return {
            rooms: state.rooms.map((room) =>
              room.id === roomId
                ? { ...room, updatedAt: Date.now(), messages: [...room.messages, msg] }
                : room,
            ),
          };
        });
        return msgId;
      },

      appendToAssistantMessage: (id, chunk) =>
        set((state) => {
          const roomId = state.activeRoomId;
          if (!roomId) return state;
          return {
            rooms: state.rooms.map((room) =>
              room.id === roomId
                ? {
                    ...room,
                    messages: room.messages.map((m) =>
                      m.id === id
                        ? { ...m, content: m.content + chunk, status: 'streaming' as const }
                        : m,
                    ),
                  }
                : room,
            ),
          };
        }),

      setMessageStatus: (id, status) =>
        set((state) => {
          const roomId = state.activeRoomId;
          if (!roomId) return state;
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
        }),

      setMessageFeedback: (id, feedback) =>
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
        }),

      setMessageReported: (id, reported) =>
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
        }),

      setMessageErrorCode: (id, errorCode) =>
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
        }),

      removeMessage: (id) =>
        set((state) => {
          const roomId = state.activeRoomId;
          if (!roomId) return state;
          return {
            rooms: state.rooms.map((room) =>
              room.id === roomId
                ? { ...room, messages: room.messages.filter((m) => m.id !== id) }
                : room,
            ),
          };
        }),

      setStreaming: (streaming) => set({ isStreaming: streaming }),

      setRoomSummary: (roomId, summary, lastSummarizedIndex) =>
        set((state) => ({
          rooms: state.rooms.map((room) =>
            room.id === roomId ? { ...room, summary, lastSummarizedIndex } : room,
          ),
        })),

      getActiveRoom: () => {
        const { rooms, activeRoomId } = get();
        return rooms.find((r) => r.id === activeRoomId);
      },

      getActiveMessages: () => {
        const room = get().getActiveRoom();
        return room?.messages ?? [];
      },
    }),
    {
      name: 'lume.storage.ai-chat',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      partialize: (state) => ({
        rooms: state.rooms,
        activeRoomId: state.activeRoomId,
      }),
      migrate: (persisted, version) => {
        const state = persisted as { rooms?: ChatRoom[]; activeRoomId?: string | null };
        if (version === 0) {
          return {
            ...state,
            rooms: (state.rooms ?? []).map((room) => ({
              ...room,
              lastSummarizedIndex: room.lastSummarizedIndex ?? 0,
              verseContext: null,
            })),
          };
        }
        if (version === 1) {
          return {
            ...state,
            rooms: (state.rooms ?? []).map((room) => ({
              ...room,
              verseContext: null,
            })),
          };
        }
        return persisted as { rooms: ChatRoom[]; activeRoomId: string | null };
      },
    },
  ),
);
