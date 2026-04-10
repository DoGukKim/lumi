import type { ChatRoom, Message, VerseContext } from './types';

// ---------------------------------------------------------------------------
// Slice interfaces
// ---------------------------------------------------------------------------

export interface RoomSlice {
  rooms: ChatRoom[];
  roomsMap: Record<string, ChatRoom>;
  activeRoomId: string | null;
  pendingVerseContext: VerseContext | null;
  _isHydrated: boolean;

  hydrate: () => void;
  prepareNewRoom: (verseContext?: VerseContext | null) => void;
  ensureActiveRoom: () => void;
  createRoom: (verseContext?: VerseContext | null) => string;
  setActiveRoom: (id: string) => void;
  deleteRoom: (id: string) => void;
  deleteAllRooms: () => void;
  setRoomSummary: (roomId: string, summary: string, lastSummarizedIndex: number) => void;
  getActiveRoom: () => ChatRoom | undefined;
}

export interface PaginationSlice {
  hasMoreMessages: Record<string, boolean>;
  isLoadingMore: boolean;
  _oldestLoadedSortOrders: Record<string, number>;

  loadMoreMessages: (roomId: string) => void;
}

export interface MessageSlice {
  addUserMessage: (content: string) => void;
  addAssistantMessage: () => string;
  updateMessageContent: (msgId: string, content: string) => void;
  setMessageStatus: (msgId: string, nextStatus: Message['status']) => void;
  setMessageFeedback: (msgId: string, feedback: Message['feedback']) => void;
  setMessageReported: (msgId: string, reported: boolean) => void;
  setMessageErrorCode: (msgId: string, errorCode: Message['errorCode']) => void;
  removeMessage: (msgId: string) => void;
  getActiveRoomMessages: () => Message[];
}

export type ChatState = RoomSlice & PaginationSlice & MessageSlice;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const MESSAGES_PAGE_SIZE = 20;

// ---------------------------------------------------------------------------
// Shared utilities
// ---------------------------------------------------------------------------

export function buildRoomsMap(rooms: ChatRoom[]): Record<string, ChatRoom> {
  const map: Record<string, ChatRoom> = {};
  for (const room of rooms) {
    map[room.id] = room;
  }
  return map;
}

export function updateRoom(
  state: ChatState,
  roomId: string,
  updatedRoom: ChatRoom,
): Pick<ChatState, 'rooms' | 'roomsMap'> {
  return {
    rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
    roomsMap: { ...state.roomsMap, [roomId]: updatedRoom },
  };
}

/**
 * Resolve the active room from state.
 * Returns `null` when no active room exists.
 */
export function resolveActiveRoom(state: ChatState): { roomId: string; room: ChatRoom } | null {
  const roomId = state.activeRoomId;
  if (!roomId) return null;
  const room = state.roomsMap[roomId];
  if (!room) return null;
  return { roomId, room };
}

/**
 * Map messages of the active room and return updated `rooms` + `roomsMap`.
 * Returns `state` unchanged when no active room exists.
 */
export function updateActiveRoomMessages(
  state: ChatState,
  updater: (messages: Message[]) => Message[],
): ChatState | Pick<ChatState, 'rooms' | 'roomsMap'> {
  const activeRoom = resolveActiveRoom(state);
  if (!activeRoom) return state;
  const { roomId, room } = activeRoom;

  const updatedRoom = { ...room, messages: updater(room.messages) };
  return updateRoom(state, roomId, updatedRoom);
}

/** Create a message-list updater that patches a single message by ID. */
export function patchMessage(id: string, patch: Partial<Message>): (msgs: Message[]) => Message[] {
  return (msgs) => msgs.map((m) => (m.id === id ? { ...m, ...patch } : m));
}

/** Fast-path variant: checks the last message first (streaming target), falls back to full scan. */
export function patchLastMessage(
  id: string,
  patch: Partial<Message>,
): (msgs: Message[]) => Message[] {
  return (msgs) => {
    const last = msgs[msgs.length - 1];
    if (last?.id === id) {
      const updated = [...msgs];
      updated[msgs.length - 1] = { ...last, ...patch };
      return updated;
    }
    return msgs.map((m) => (m.id === id ? { ...m, ...patch } : m));
  };
}
