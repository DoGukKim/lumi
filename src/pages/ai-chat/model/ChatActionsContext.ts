import { createContext, useContext } from 'react';

export interface ChatActions {
  sendMessage: (content: string, prompt?: string) => void;
  handleStop: () => void;
  handleRetry: (userContent: string, failedMsgId: string) => void;
}

export const ChatActionsContext = createContext<ChatActions | null>(null);

export function useChatActions(): ChatActions {
  const ctx = useContext(ChatActionsContext);
  if (!ctx) {
    throw new Error('useChatActions must be used within ChatActionsContext.Provider');
  }
  return ctx;
}
