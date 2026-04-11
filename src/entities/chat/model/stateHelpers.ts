import type { ChatRoom, Message } from './types';
import type { ChatState } from './useChatStore';

export const MESSAGES_PAGE_SIZE = 20;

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

export function resolveActiveRoom(state: ChatState): { roomId: string; room: ChatRoom } | null {
  const roomId = state.activeRoomId;
  if (!roomId) return null;
  const room = state.roomsMap[roomId];
  if (!room) return null;
  return { roomId, room };
}

/**
 * Maps messages of the active room. Returns `state` unchanged when no active
 * room exists or when the updater returns the same messages reference.
 */
export function updateActiveRoomMessages(
  state: ChatState,
  updater: (messages: Message[]) => Message[],
): ChatState | Pick<ChatState, 'rooms' | 'roomsMap'> {
  const activeRoom = resolveActiveRoom(state);
  if (!activeRoom) return state;
  const { roomId, room } = activeRoom;

  const nextMessages = updater(room.messages);
  if (nextMessages === room.messages) return state;

  const updatedRoom = { ...room, messages: nextMessages };
  return updateRoom(state, roomId, updatedRoom);
}

export function patchMessage(id: string, patch: Partial<Message>): (msgs: Message[]) => Message[] {
  return (msgs) => msgs.map((m) => (m.id === id ? { ...m, ...patch } : m));
}

/**
 * Fast-path variant for streaming: checks the last message first and
 * short-circuits when the patch would not change any fields.
 */
export function patchLastMessage(
  id: string,
  patch: Partial<Message>,
): (msgs: Message[]) => Message[] {
  return (msgs) => {
    const last = msgs[msgs.length - 1];
    if (last?.id !== id) {
      return msgs.map((m) => (m.id === id ? { ...m, ...patch } : m));
    }

    const patchKeys = Object.keys(patch) as (keyof Message)[];
    const hasChange = patchKeys.some((key) => patch[key] !== last[key]);
    if (!hasChange) return msgs;

    const updated = msgs.slice();
    updated[msgs.length - 1] = { ...last, ...patch };
    return updated;
  };
}
