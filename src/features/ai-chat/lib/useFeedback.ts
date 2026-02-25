import { useCallback } from 'react';

import { Logger, useToast } from '@/shared';

import { deleteFeedback, submitFeedback } from '../api';
import { FEEDBACK_ERROR_TOAST, FEEDBACK_TOAST } from '../model/constants';
import type { FeedbackPayload, Message } from '../model/types';
import { useChatStore } from '../model/useChatStore';

interface DislikeFeedbackParams {
  reasonTag: string;
  feedbackDetail: string | null;
  isInappropriate: boolean;
}

export function useFeedback() {
  const toast = useToast();

  /** like 토글 및 dislike 토글 off 처리. 신규 dislike는 페이지에서 네비게이션으로 처리 */
  const handleFeedback = useCallback(
    async (message: Message, vote: 'like' | 'dislike') => {
      const store = useChatStore.getState();
      const room = store.getActiveRoom();
      if (!room) return;

      const previousFeedback = message.feedback;
      const isSameVote = previousFeedback === vote;

      // 같은 투표 토글 off
      if (isSameVote) {
        store.setMessageFeedback(message.id, null);
        try {
          await deleteFeedback(message.id);
        } catch (error) {
          Logger.error('[Feedback] Failed to delete', error);
          store.setMessageFeedback(message.id, previousFeedback ?? null);
          toast.show({ message: FEEDBACK_ERROR_TOAST });
        }
        return;
      }

      // 신규 like
      if (vote === 'like') {
        store.setMessageFeedback(message.id, 'like');
        toast.show({ message: FEEDBACK_TOAST });

        try {
          const msgIndex = room.messages.findIndex((m) => m.id === message.id);
          const userMsg = room.messages
            .slice(0, msgIndex)
            .reverse()
            .find((m) => m.role === 'user');

          if (previousFeedback) {
            await deleteFeedback(message.id);
          }
          await submitFeedback({
            userQuery: userMsg?.content ?? '',
            aiResponse: message.content,
            voteType: 'LIKE',
            messageId: message.id,
          });
        } catch (error) {
          Logger.error('[Feedback] Failed', error);
          useChatStore.getState().setMessageFeedback(message.id, previousFeedback ?? null);
          toast.show({ message: FEEDBACK_ERROR_TOAST });
        }
      }
    },
    [toast],
  );

  const submitDislikeFeedback = useCallback(
    async (message: Message, params: DislikeFeedbackParams) => {
      const store = useChatStore.getState();
      const room = store.getActiveRoom();
      if (!room) return;

      const previousFeedback = message.feedback;

      // Optimistic UI
      store.setMessageFeedback(message.id, 'dislike');
      if (params.isInappropriate) {
        store.setMessageReported(message.id, true);
      }
      toast.show({ message: FEEDBACK_TOAST });

      try {
        const msgIndex = room.messages.findIndex((m) => m.id === message.id);
        const userMsg = room.messages
          .slice(0, msgIndex)
          .reverse()
          .find((m) => m.role === 'user');

        if (previousFeedback) {
          await deleteFeedback(message.id);
        }

        const payload: FeedbackPayload = {
          userQuery: userMsg?.content ?? '',
          aiResponse: message.content,
          voteType: 'DISLIKE',
          reasonTag: params.reasonTag,
          feedbackDetail: params.feedbackDetail,
          messageId: message.id,
        };

        await submitFeedback(payload);
      } catch (error) {
        Logger.error('[Feedback] Failed to submit dislike', error);
        useChatStore.getState().setMessageFeedback(message.id, previousFeedback ?? null);
        if (params.isInappropriate) {
          useChatStore.getState().setMessageReported(message.id, false);
        }
        toast.show({ message: FEEDBACK_ERROR_TOAST });
      }
    },
    [toast],
  );

  return { handleFeedback, submitDislikeFeedback };
}
