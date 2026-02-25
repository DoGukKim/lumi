import { AppError, supabase } from '@/shared';

import type { FeedbackPayload } from '../model/types';

async function getAuthUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) return data.session.user.id;

  const { data: refreshData } = await supabase.auth.refreshSession();
  if (refreshData?.session?.user) return refreshData.session.user.id;

  const { data: anonData, error } = await supabase.auth.signInAnonymously();
  if (error || !anonData.user) throw new AppError('인증이 필요합니다.', 'AUTH_ERROR', error);
  return anonData.user.id;
}

export async function submitFeedback(payload: FeedbackPayload): Promise<void> {
  const userId = await getAuthUserId();

  const { error } = await supabase.from('ai_feedback_logs').insert({
    user_id: userId,
    user_query: payload.userQuery,
    ai_response: payload.aiResponse,
    vote_type: payload.voteType,
    reason_tag: payload.reasonTag ?? null,
    feedback_detail: payload.feedbackDetail ?? null,
    message_id: payload.messageId,
  });

  if (error) {
    throw new AppError(error.message ?? '피드백 저장에 실패했습니다.', 'FEEDBACK_ERROR', error);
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
    throw new AppError(error.message ?? '피드백 삭제에 실패했습니다.', 'FEEDBACK_ERROR', error);
  }
}
