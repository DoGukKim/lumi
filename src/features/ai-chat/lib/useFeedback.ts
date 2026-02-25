import { useCallback } from 'react';

import { Logger, useToast } from '@/shared';

import { deleteFeedback, submitFeedback } from '../api';
import { FEEDBACK_ERROR_TOAST, FEEDBACK_TOAST } from '../model/constants';
import type { Message } from '../model/types';
import { useChatStore } from '../model/useChatStore';

export function useFeedback() {
  const toast = useToast();

  const handleFeedback = useCallback(
    async (message: Message, vote: 'like' | 'dislike') => {
      const store = useChatStore.getState();
      const room = store.getActiveRoom();
      if (!room) return;

      const previousFeedback = message.feedback;
      const isSameVote = previousFeedback === vote;

      // Optimistic UI
      store.setMessageFeedback(message.id, isSameVote ? null : vote);
      if (!isSameVote) {
        toast.show({ message: FEEDBACK_TOAST });
      }

      try {
        const msgIndex = room.messages.findIndex((m) => m.id === message.id);
        const userMsg = room.messages
          .slice(0, msgIndex)
          .reverse()
          .find((m) => m.role === 'user');

        if (isSameVote) {
          await deleteFeedback(message.id);
        } else {
          if (previousFeedback) {
            await deleteFeedback(message.id);
          }
          await submitFeedback({
            userQuery: userMsg?.content ?? '',
            aiResponse: message.content,
            voteType: vote === 'like' ? 'LIKE' : 'DISLIKE',
            messageId: message.id,
          });
        }
      } catch (error) {
        Logger.error('[Feedback] Failed', error);
        useChatStore.getState().setMessageFeedback(message.id, previousFeedback ?? null);
        toast.show({ message: FEEDBACK_ERROR_TOAST });
      }
    },
    [toast],
  );

  return { handleFeedback };
}
