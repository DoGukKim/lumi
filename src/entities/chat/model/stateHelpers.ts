import type { Message } from './message';
import type { ChatRoom } from './room';
import type { MessageWindow } from './slices/messageSlice';
import type { ChatState } from './useChatStore';

export const MESSAGES_PAGE_SIZE = 20;

const EMPTY_MESSAGES: Message[] = [];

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

export function updateMessageWindow(
  state: ChatState,
  roomId: string,
  messageWindow: MessageWindow,
): Pick<ChatState, 'messageWindows'> {
  return { messageWindows: { ...state.messageWindows, [roomId]: messageWindow } };
}

/** 방의 메시지 목록만 바꾼다. 아직 불러온 적 없는 방이면 빈 목록에서 시작한다. */
export function updateWindowMessages(
  state: ChatState,
  roomId: string,
  updater: (messages: Message[]) => Message[],
): Pick<ChatState, 'messageWindows'> {
  const current = state.messageWindows[roomId] ?? { messages: EMPTY_MESSAGES, hasMore: false };
  return updateMessageWindow(state, roomId, { ...current, messages: updater(current.messages) });
}

export function resolveActiveRoom(state: ChatState): { roomId: string; room: ChatRoom } | null {
  const roomId = state.activeRoomId;
  if (!roomId) return null;
  const room = state.roomsMap[roomId];
  if (!room) return null;
  return { roomId, room };
}

/**
 * 활성 대화방에 불러온 메시지. 활성 방이 없거나 아직 불러오지 않았으면 항상 같은 빈 배열
 * 참조를 돌려준다. 셀렉터가 매번 새 배열을 반환해 리렌더가 반복되는 것을 막기 위함이다.
 */
export function selectActiveRoomMessages(state: ChatState): Message[] {
  if (!state.activeRoomId) return EMPTY_MESSAGES;
  return state.messageWindows[state.activeRoomId]?.messages ?? EMPTY_MESSAGES;
}

/**
 * 이미 불러온 방의 메시지 목록을 변환한다. 불러오지 않았거나 삭제된 방이면, 또는 updater가
 * 동일한 메시지 참조를 그대로 반환하면 `state`를 변경 없이 그대로 돌려준다.
 */
export function updateLoadedRoomMessages(
  state: ChatState,
  roomId: string,
  updater: (messages: Message[]) => Message[],
): ChatState | Pick<ChatState, 'messageWindows'> {
  const current = state.messageWindows[roomId];
  if (!current) return state;

  const nextMessages = updater(current.messages);
  if (nextMessages === current.messages) return state;

  return updateMessageWindow(state, roomId, { ...current, messages: nextMessages });
}

/** 활성 대화방의 메시지 목록을 변환한다. 활성 방이 없으면 `state`를 그대로 돌려준다. */
export function updateActiveRoomMessages(
  state: ChatState,
  updater: (messages: Message[]) => Message[],
): ChatState | Pick<ChatState, 'messageWindows'> {
  const roomId = state.activeRoomId;
  if (!roomId) return state;
  return updateLoadedRoomMessages(state, roomId, updater);
}

export function patchMessage(id: string, patch: Partial<Message>): (msgs: Message[]) => Message[] {
  return (msgs) => msgs.map((m) => (m.id === id ? { ...m, ...patch } : m));
}
