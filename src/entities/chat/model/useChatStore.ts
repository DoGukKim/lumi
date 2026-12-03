import { create } from 'zustand';

import { createMessageSlice, type MessageSlice } from './slices/messageSlice';
import { createRoomSlice, type RoomSlice } from './slices/roomSlice';

export type ChatState = RoomSlice & MessageSlice;

export const useChatStore = create<ChatState>()((...args) => ({
  ...createRoomSlice(...args),
  ...createMessageSlice(...args),
}));
