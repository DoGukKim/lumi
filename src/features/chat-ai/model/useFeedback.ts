import { useCallback } from 'react';

import { type Message, useChatStore } from '@/entities/chat';
import { Logger } from '@/shared/lib/logger';
import { useToast } from '@/shared/ui/toast';

import { deleteFeedback, type FeedbackPayload, submitFeedback } from '../api/submitFeedback';
import { findPreviousUserMessage } from '../lib/findPreviousUserMessage';
import { FEEDBACK_ERROR_TOAST, FEEDBACK_TOAST } from './constants';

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
      const room = useChatStore.getState().getActiveRoom();
      if (!room) return;

      const previousFeedback = message.feedback;
      const isSameVote = previousFeedback === vote;

      // 같은 투표 토글 off
      if (isSameVote) {
        useChatStore.getState().setMessageFeedback(message.id, null);
        try {
          await deleteFeedback(message.id);
        } catch (error) {
          Logger.error('[Feedback] Failed to delete', error);
          useChatStore.getState().setMessageFeedback(message.id, previousFeedback);
          toast.show({ message: FEEDBACK_ERROR_TOAST });
        }
        return;
      }

      // 신규 like
      if (vote === 'like') {
        useChatStore.getState().setMessageFeedback(message.id, 'like');
        toast.show({ message: FEEDBACK_TOAST });

        try {
          const userMsg = findPreviousUserMessage(
            useChatStore.getState().getActiveRoomMessages(),
            message.id,
          );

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
          useChatStore.getState().setMessageFeedback(message.id, previousFeedback);
          toast.show({ message: FEEDBACK_ERROR_TOAST });
        }
      }
    },
    [toast],
  );

  const submitDislikeFeedback = useCallback(
    async (message: Message, params: DislikeFeedbackParams) => {
      const room = useChatStore.getState().getActiveRoom();
      if (!room) return;

      const previousFeedback = message.feedback;

      // 낙관적 업데이트 — 실패 시 previousFeedback으로 롤백
      useChatStore.getState().setMessageFeedback(message.id, 'dislike');
      if (params.isInappropriate) {
        useChatStore.getState().setMessageReported(message.id, true);
      }
      toast.show({ message: FEEDBACK_TOAST });

      try {
        const userMsg = findPreviousUserMessage(
          useChatStore.getState().getActiveRoomMessages(),
          message.id,
        );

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
        useChatStore.getState().setMessageFeedback(message.id, previousFeedback);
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
