const AI_CHAT_BASE = ['ai-chat'] as const;

export const aiChatKeys = {
  all: AI_CHAT_BASE,
  feedback: (messageId: string) => [...AI_CHAT_BASE, 'feedback', messageId] as const,
} as const;
