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
 * 활성 대화방의 메시지 목록을 변환한다. 활성 방이 없거나 updater가 동일한 메시지
 * 참조를 그대로 반환하면 `state`를 변경 없이 그대로 돌려준다.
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
