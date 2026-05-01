import type { Message } from '@/entities/chat';

/** Find the nearest user message before the message with `targetId`. */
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
