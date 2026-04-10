import { create } from 'zustand';

import { createMessageSlice, type MessageSlice } from './slices/messageSlice';
import { createPaginationSlice, type PaginationSlice } from './slices/paginationSlice';
import { createRoomSlice, type RoomSlice } from './slices/roomSlice';

export type ChatState = RoomSlice & PaginationSlice & MessageSlice;

export const useChatStore = create<ChatState>()((...args) => ({
  ...createRoomSlice(...args),
  ...createPaginationSlice(...args),
  ...createMessageSlice(...args),
}));
