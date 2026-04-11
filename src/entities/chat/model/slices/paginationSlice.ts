import type { StateCreator } from 'zustand';

import * as repo from '../../api/chatRepository';
import { MESSAGES_PAGE_SIZE, updateRoom } from '../stateHelpers';
import type { ChatState } from '../useChatStore';

export interface PaginationSlice {
  /** 위로 스크롤 시 더 불러올 과거 메시지가 있는지(방별). */
  hasMoreMessages: Record<string, boolean>;
  isLoadingMore: boolean;
  _earliestSortOrders: Record<string, number>;

  loadMoreMessages: (roomId: string) => void;
}

export const createPaginationSlice: StateCreator<ChatState, [], [], PaginationSlice> = (
  set,
  get,
) => ({
  hasMoreMessages: {},
  isLoadingMore: false,
  _earliestSortOrders: {},

  loadMoreMessages: (roomId) => {
    const state = get();
    if (state.isLoadingMore || !state.hasMoreMessages[roomId]) return;
    const earliestSortOrder = state._earliestSortOrders[roomId];
    if (earliestSortOrder === undefined) return;

    set({ isLoadingMore: true });

    const { messages: olderMsgs, earliestSortOrder: nextEarliestSortOrder } =
      repo.getMessagesBeforeSortOrder(roomId, earliestSortOrder, MESSAGES_PAGE_SIZE);

    set((s) => {
      const room = s.roomsMap[roomId];
      const updatedRoom = room
        ? { ...room, messages: [...olderMsgs, ...room.messages] }
        : undefined;

      return {
        isLoadingMore: false,
        hasMoreMessages: { ...s.hasMoreMessages, [roomId]: olderMsgs.length >= MESSAGES_PAGE_SIZE },
        _earliestSortOrders:
          nextEarliestSortOrder !== null
            ? { ...s._earliestSortOrders, [roomId]: nextEarliestSortOrder }
            : s._earliestSortOrders,
        ...(updatedRoom ? updateRoom(s, roomId, updatedRoom) : {}),
      };
    });
  },
});
