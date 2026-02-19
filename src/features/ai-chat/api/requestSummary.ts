import { AppError, parseResponse, supabase } from '@/shared';

import { AskQuestionResponseSchema } from '../model/types';

const INITIAL_SUMMARY_PROMPT =
  '지금까지의 대화 내용을 3~4문장으로 간결하게 요약해주세요. 핵심 주제와 논의된 내용을 포함해주세요.';

const INCREMENTAL_SUMMARY_PROMPT =
  '기존 요약과 이후 새로운 대화 내용을 종합하여, 전체 대화를 3~4문장으로 다시 요약해주세요. 핵심 주제와 최근 논의된 내용을 반영해주세요.';

export async function requestSummary(
  conversationHistory: { role: string; content: string }[],
  previousSummary?: string | null,
): Promise<string> {
  const isIncremental = !!previousSummary;
  const question = isIncremental ? INCREMENTAL_SUMMARY_PROMPT : INITIAL_SUMMARY_PROMPT;

  const history = isIncremental
    ? [
        { role: 'assistant', content: `[이전 대화 요약] ${previousSummary}` },
        ...conversationHistory,
      ]
    : conversationHistory;

  const { data, error } = await supabase.functions.invoke('ask-question', {
    body: {
      question,
      conversationHistory: history,
      isSummaryRequest: true,
    },
  });

  if (error) {
    throw new AppError(error.message ?? '요약 요청에 실패했습니다.', 'SUMMARY_ERROR', error);
  }

  const parsed = parseResponse(AskQuestionResponseSchema, data, 'requestSummary');
  return parsed.answer;
}
