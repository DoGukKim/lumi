import { createContext, use } from 'react';

export interface ChatActions {
  /** @returns 질문을 보냈는지 */
  sendMessage: (content: string, prompt?: string) => boolean;
  handleStop: () => void;
  handleRetry: (failedMsgId: string) => void;
}

export const ChatActionsContext = createContext<ChatActions | null>(null);

export function useChatActions(): ChatActions {
  const ctx = use(ChatActionsContext);
  if (!ctx) {
    throw new Error('useChatActions must be used within ChatActionsContext.Provider');
  }
  return ctx;
}
