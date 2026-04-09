import type { StateCreator } from 'zustand';

import { safeDbWrite } from '@/shared';

import * as repo from '../../api/chatRepository';
import { generateId } from '../../lib';
import {
  buildRoomsMap,
  type ChatState,
  MESSAGES_PAGE_SIZE,
  type RoomSlice,
  updateRoom,
} from '../helpers';
import type { ChatRoom, VerseContext } from '../types';

export const createRoomSlice: StateCreator<ChatState, [], [], RoomSlice> = (set, get) => ({
  rooms: [],
  roomsMap: {},
  activeRoomId: null,
  pendingVerseContext: null,
  _isHydrated: false,

  hydrate: () => {
    if (get()._isHydrated) return;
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
      pendingVerseContext: verseContext ?? null,
    });
  },

  ensureActiveRoom: () => {
    if (get().activeRoomId) return;
    const vc = get().pendingVerseContext;
    const roomId = get().createRoom(vc);
    if (roomId) {
      set({ pendingVerseContext: null });
    }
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
      verseContext: (verseContext ?? null) as VerseContext | null,
      messageCount: 0,
    };

    const write = safeDbWrite(() => repo.insertRoom(room));
    if (!write.success) return '';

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

  deleteAllRooms: () => {
    const write = safeDbWrite(() => repo.deleteAllRooms());
    if (!write.success) return;

    set({
      rooms: [],
      roomsMap: {},
      activeRoomId: null,
      hasMoreMessages: {},
      _oldestLoadedSortOrders: {},
    });
  },

  deleteRoom: (id) => {
    const write = safeDbWrite(() => repo.deleteRoomById(id));
    if (!write.success) return;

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

  setRoomSummary: (roomId, summary, lastSummarizedIndex) => {
    const write = safeDbWrite(() => repo.updateRoomSummary(roomId, summary, lastSummarizedIndex));
    if (!write.success) return;

    set((state) => {
      const room = state.roomsMap[roomId];
      if (!room) return state;
      return updateRoom(state, roomId, { ...room, summary, lastSummarizedIndex });
    });
  },

  getActiveRoom: () => {
    const { roomsMap, activeRoomId } = get();
    return activeRoomId ? roomsMap[activeRoomId] : undefined;
  },
});
