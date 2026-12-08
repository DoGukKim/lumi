import type { Message } from './message';
import type { ChatRoom } from './room';
import type { MessageWindow } from './slices/messageSlice';
import type { ChatState } from './useChatStore';

export const MESSAGES_PAGE_SIZE = 20;

/** 활성 방이 없거나 메시지가 없는 방의 메시지 묶음 */
export const EMPTY_MESSAGE_WINDOW: MessageWindow = { messages: [], hasMore: false };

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
): Pick<ChatState, 'roomsMap'> {
  return { roomsMap: { ...state.roomsMap, [roomId]: updatedRoom } };
}

export function resolveActiveRoom(state: ChatState): { roomId: string; room: ChatRoom } | null {
  const roomId = state.activeRoomId;
  if (!roomId) return null;
  const room = state.roomsMap[roomId];
  if (!room) return null;
  return { roomId, room };
}

/** 활성 대화방에 불러온 메시지. 활성 방이 없으면 빈 배열이다. */
export function selectActiveRoomMessages(state: ChatState): Message[] {
  return state.messageWindow.messages;
}

/** 활성 대화방의 메시지 목록만 바꾼다. */
export function updateActiveRoomMessages(
  state: ChatState,
  updater: (messages: Message[]) => Message[],
): Pick<ChatState, 'messageWindow'> {
  const { messageWindow } = state;
  return { messageWindow: { ...messageWindow, messages: updater(messageWindow.messages) } };
}

export function patchMessage(id: string, patch: Partial<Message>): (msgs: Message[]) => Message[] {
  return (msgs) => msgs.map((m) => (m.id === id ? { ...m, ...patch } : m));
}
