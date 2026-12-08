import type { StateCreator } from 'zustand';

import { safeDbWrite } from '@/shared/lib/database';

import * as repo from '../../api/chatRepository';
import { generateId } from '../../lib/generateId';
import type { ChatRoom, RoomSummary, VerseContext } from '../room';
import {
  buildRoomsMap,
  EMPTY_MESSAGE_WINDOW,
  MESSAGES_PAGE_SIZE,
  updateRoom,
} from '../stateHelpers';
import type { ChatState } from '../useChatStore';

interface CommitRoomSummaryParams {
  roomId: string;
  /** 요약을 요청하기 시작한 시점의 `summary.lastSortOrder`. 그때 요약이 없었으면 null. */
  expectedLastSortOrder: number | null;
  summary: RoomSummary;
}

export interface RoomSlice {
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
  /**
   * 요약 경계가 요청을 시작한 시점 그대로일 때만 요약을 저장한다.
   * 그사이 경계가 바뀌었거나 저장에 실패하면 아무것도 바꾸지 않고 false를 반환한다.
   */
  commitRoomSummary: (params: CommitRoomSummaryParams) => boolean;
  getActiveRoom: () => ChatRoom | undefined;
}

export const createRoomSlice: StateCreator<ChatState, [], [], RoomSlice> = (set, get) => ({
  roomsMap: {},
  activeRoomId: null,
  stagedVerseContext: null,
  _isHydrated: false,

  hydrate: () => {
    if (get()._isHydrated) return;

    safeDbWrite(() => repo.markUnfinishedMessagesInterrupted());

    set({
      roomsMap: buildRoomsMap(repo.getAllRooms()),
      _isHydrated: true,
    });
  },

  prepareNewRoom: (verseContext) => {
    set({
      activeRoomId: null,
      messageWindow: EMPTY_MESSAGE_WINDOW,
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
      verseContext: verseContext ?? null,
      totalMessageCount: 0,
    };

    const dbWrite = safeDbWrite(() => repo.insertRoom(room));
    if (!dbWrite.success) return '';

    set((state) => ({
      ...updateRoom(state, roomId, room),
      activeRoomId: roomId,
      messageWindow: EMPTY_MESSAGE_WINDOW,
    }));

    return roomId;
  },

  setActiveRoom: (roomId) => {
    const targetRoom = get().roomsMap[roomId];
    const messages = repo.getRecentMessages(roomId, MESSAGES_PAGE_SIZE);
    const hasMore = targetRoom !== undefined && targetRoom.totalMessageCount > messages.length;

    set({ activeRoomId: roomId, messageWindow: { messages, hasMore } });
  },

  deleteAllRooms: () => {
    const dbWrite = safeDbWrite(() => repo.deleteAllRooms());
    if (!dbWrite.success) return;

    set({
      roomsMap: {},
      activeRoomId: null,
      messageWindow: EMPTY_MESSAGE_WINDOW,
    });
  },

  deleteRoom: (roomId) => {
    const dbWrite = safeDbWrite(() => repo.deleteRoom(roomId));
    if (!dbWrite.success) return;

    set((state) => {
      const { [roomId]: _room, ...remainingRooms } = state.roomsMap;
      if (state.activeRoomId !== roomId) return { roomsMap: remainingRooms };

      return {
        roomsMap: remainingRooms,
        activeRoomId: null,
        messageWindow: EMPTY_MESSAGE_WINDOW,
      };
    });
  },

  commitRoomSummary: ({ roomId, expectedLastSortOrder, summary }) => {
    const dbWrite = safeDbWrite(() =>
      repo.replaceRoomSummary(roomId, expectedLastSortOrder, summary),
    );
    if (!dbWrite.success || !dbWrite.result) return false;

    set((state) => {
      const room = state.roomsMap[roomId];
      if (!room) return state;

      return updateRoom(state, roomId, { ...room, summary });
    });
    return true;
  },

  getActiveRoom: () => {
    const { roomsMap, activeRoomId } = get();
    return activeRoomId ? roomsMap[activeRoomId] : undefined;
  },
});
