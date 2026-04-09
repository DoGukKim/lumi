import { create } from 'zustand';

import type { ChatState } from './helpers';
import { createMessageSlice } from './slices/messageSlice';
import { createPaginationSlice } from './slices/paginationSlice';
import { createRoomSlice } from './slices/roomSlice';

export const useChatStore = create<ChatState>()((...args) => ({
  ...createRoomSlice(...args),
  ...createPaginationSlice(...args),
  ...createMessageSlice(...args),
}));
