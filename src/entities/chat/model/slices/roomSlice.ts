import type { StateCreator } from 'zustand';

import { safeDbWrite } from '@/shared/lib/database';

import * as repo from '../../api/chatRepository';
import { generateId } from '../../lib/generateId';
import { buildRoomsMap, MESSAGES_PAGE_SIZE, updateRoom } from '../stateHelpers';
import type { ChatRoom, VerseContext } from '../types';
import type { ChatState } from '../useChatStore';

export interface RoomSlice {
  rooms: ChatRoom[];
  roomsMap: Record<string, ChatRoom>;
  activeRoomId: string | null;
  stagedVerseContext: VerseContext | null;
  _isHydrated: boolean;

  hydrate: () => void;
  prepareNewRoom: (verseContext?: VerseContext | null) => void;
  ensureActiveRoom: () => void;
  createRoom: (verseContext?: VerseContext | null) => string;
  setActiveRoom: (roomId: string) => void;
  deleteRoom: (id: string) => void;
  deleteAllRooms: () => void;
  setRoomSummary: (roomId: string, summary: string, lastSummarizedSortOrder: number) => void;
  getActiveRoom: () => ChatRoom | undefined;
}

export const createRoomSlice: StateCreator<ChatState, [], [], RoomSlice> = (set, get) => ({
  rooms: [],
  roomsMap: {},
  activeRoomId: null,
  stagedVerseContext: null,
  _isHydrated: false,

  hydrate: () => {
    if (get()._isHydrated) return;

    // 이전 세션(크래시·강제 종료)이 남긴 미확정 행 정리 — 실패해도 하이드레이션은 계속 진행
    safeDbWrite(() => repo.markUnfinishedMessagesInterrupted());

    const rooms = repo.getAllRooms();

    set({
      rooms,
      roomsMap: buildRoomsMap(rooms),
      _isHydrated: true,
    });
  },

  prepareNewRoom: (verseContext) => {
    set({
      activeRoomId: null,
      stagedVerseContext: verseContext ?? null,
    });
  },

  ensureActiveRoom: () => {
    if (get().activeRoomId) return;

    const vc = get().stagedVerseContext;
    const roomId = get().createRoom(vc);

    if (roomId) {
      set({ stagedVerseContext: null });
    }
  },

  createRoom: (verseContext) => {
    const roomId = generateId();
    const now = Date.now();
    const room: ChatRoom = {
      id: roomId,
      title: '',
      createdAt: now,
      updatedAt: now,
      summary: null,
      lastSummarizedSortOrder: 0,
      messages: [],
      verseContext: verseContext ?? null,
      totalMessageCount: 0,
    };

    const dbWrite = safeDbWrite(() => repo.insertRoom(room));
    if (!dbWrite.success) return '';

    set((state) => {
      const rooms = [room, ...state.rooms];

      return {
        rooms,
        roomsMap: { ...state.roomsMap, [roomId]: room },
        activeRoomId: roomId,
      };
    });

    return roomId;
  },

  setActiveRoom: (roomId) => {
    const targetRoom = get().roomsMap[roomId];
    const { messages, earliestSortOrder } = repo.getRecentMessages(roomId, MESSAGES_PAGE_SIZE);
    const hasMoreOlderMessages =
      targetRoom !== undefined && targetRoom.totalMessageCount > messages.length;

    set((state) => {
      const currentRoom = state.roomsMap[roomId];
      const roomUpdate = currentRoom
        ? updateRoom(state, roomId, { ...currentRoom, messages })
        : undefined;

      const nextHasMoreMessages = {
        ...state.hasMoreMessages,
        [roomId]: hasMoreOlderMessages,
      };

      const nextEarliestSortOrders =
        earliestSortOrder !== null
          ? { ...state._earliestSortOrders, [roomId]: earliestSortOrder }
          : state._earliestSortOrders;

      return {
        activeRoomId: roomId,
        hasMoreMessages: nextHasMoreMessages,
        _earliestSortOrders: nextEarliestSortOrders,
        ...(roomUpdate ?? {}),
      };
    });
  },

  deleteAllRooms: () => {
    const dbWrite = safeDbWrite(() => repo.deleteAllRooms());
    if (!dbWrite.success) return;

    set({
      rooms: [],
      roomsMap: {},
      activeRoomId: null,
      hasMoreMessages: {},
      _earliestSortOrders: {},
    });
  },

  deleteRoom: (roomId) => {
    const dbWrite = safeDbWrite(() => repo.deleteRoomById(roomId));
    if (!dbWrite.success) return;

    set((state) => {
      const rooms = state.rooms.filter((r) => r.id !== roomId);
      const { [roomId]: _, ...remainingMap } = state.roomsMap;
      return {
        rooms,
        roomsMap: remainingMap,
        activeRoomId: state.activeRoomId === roomId ? null : state.activeRoomId,
      };
    });
  },

  setRoomSummary: (roomId, summary, lastSummarizedSortOrder) => {
    const dbWrite = safeDbWrite(() => repo.patchRoom(roomId, { summary, lastSummarizedSortOrder }));
    if (!dbWrite.success) return;

    set((state) => {
      const room = state.roomsMap[roomId];
      if (!room) return state;

      return updateRoom(state, roomId, { ...room, summary, lastSummarizedSortOrder });
    });
  },

  getActiveRoom: () => {
    const { roomsMap, activeRoomId } = get();
    return activeRoomId ? roomsMap[activeRoomId] : undefined;
  },
});
