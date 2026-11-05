import { supabase } from '@/shared/api';

import { getAuthUserId } from './auth';
import { FeedbackError } from './errors';

export interface FeedbackPayload {
  messageId: string;
  userQuery: string;
  aiResponse: string;
  voteType: 'LIKE' | 'DISLIKE';
  reasonTag?: string | null;
  feedbackDetail?: string | null;
}

const FEEDBACK_LIMITS = {
  userQuery: 2000,
  aiResponse: 10000,
  feedbackDetail: 2000,
  reasonTag: 200,
} as const;

function truncate(value: string | null | undefined, maxLength: number): string | null {
  if (!value) return null;
  return value.length > maxLength ? value.slice(0, maxLength) : value;
}

export async function submitFeedback(payload: FeedbackPayload): Promise<void> {
  const userId = await getAuthUserId();

  const { error } = await supabase.from('ai_feedback_logs').insert({
    user_id: userId,
    user_query: truncate(payload.userQuery, FEEDBACK_LIMITS.userQuery),
    ai_response: truncate(payload.aiResponse, FEEDBACK_LIMITS.aiResponse),
    vote_type: payload.voteType,
    reason_tag: truncate(payload.reasonTag, FEEDBACK_LIMITS.reasonTag),
    feedback_detail: truncate(payload.feedbackDetail, FEEDBACK_LIMITS.feedbackDetail),
    message_id: payload.messageId,
  });

  if (error) {
    throw new FeedbackError(error.message ?? '피드백 저장에 실패했습니다.', error);
  }
}

export async function deleteFeedback(messageId: string): Promise<void> {
  const userId = await getAuthUserId();

  const { error } = await supabase
    .from('ai_feedback_logs')
    .delete()
    .eq('message_id', messageId)
    .eq('user_id', userId);

  if (error) {
    throw new FeedbackError(error.message ?? '피드백 삭제에 실패했습니다.', error);
  }
}
