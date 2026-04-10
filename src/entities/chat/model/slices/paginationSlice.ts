import type { StateCreator } from 'zustand';

import * as repo from '../../api/chatRepository';
import { MESSAGES_PAGE_SIZE, updateRoom } from '../stateHelpers';
import type { ChatState } from '../useChatStore';

export interface PaginationSlice {
  hasMoreMessages: Record<string, boolean>;
  isLoadingMore: boolean;
  _oldestLoadedSortOrders: Record<string, number>;

  loadMoreMessages: (roomId: string) => void;
}

export const createPaginationSlice: StateCreator<ChatState, [], [], PaginationSlice> = (
  set,
  get,
) => ({
  hasMoreMessages: {},
  isLoadingMore: false,
  _oldestLoadedSortOrders: {},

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
        ...(updatedRoom ? updateRoom(s, roomId, updatedRoom) : {}),
      };
    });
  },
});
