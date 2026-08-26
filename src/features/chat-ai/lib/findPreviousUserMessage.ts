import type { Message } from '@/entities/chat';

/** `targetId` 메시지 직전에 위치한 가장 가까운 사용자 메시지를 찾는다. */
export function findPreviousUserMessage(
  messages: Message[],
  targetId: string,
): Message | undefined {
  const idx = messages.findIndex((m) => m.id === targetId);
  if (idx <= 0) return undefined;
  return messages
    .slice(0, idx)
    .reverse()
    .find((m) => m.role === 'user');
}
