import { z } from 'zod';

import { supabase } from '@/shared/api';
import { DEFAULT_LOCALE } from '@/shared/config';
import { getDeviceFingerprint, getDeviceLocale } from '@/shared/lib/device';
import { parseResponse } from '@/shared/lib/validation';

import { SummaryError } from './errors';

const AskQuestionResponseSchema = z.object({
  answer: z.string(),
});

const SUMMARY_PROMPTS = {
  ko: {
    initial:
      '지금까지의 대화 내용을 3~4문장으로 간결하게 요약해주세요. 핵심 주제와 논의된 내용을 포함해주세요.',
    incremental:
      '기존 요약과 이후 새로운 대화 내용을 종합하여, 전체 대화를 3~4문장으로 다시 요약해주세요. 핵심 주제와 최근 논의된 내용을 반영해주세요.',
    previousLabel: '[이전 대화 요약]',
  },
  en: {
    initial:
      'Please summarize the conversation so far in 3-4 concise sentences. Include the key topics and what was discussed.',
    incremental:
      'Please re-summarize the entire conversation in 3-4 concise sentences, incorporating the previous summary and the new messages. Reflect the key topics and recent discussion.',
    previousLabel: '[Previous conversation summary]',
  },
} as const;

export async function requestSummary(
  conversationHistory: { role: string; content: string }[],
  previousSummary?: string | null,
): Promise<string> {
  const locale = getDeviceLocale() ?? DEFAULT_LOCALE;
  const prompts = SUMMARY_PROMPTS[locale];
  const isIncremental = !!previousSummary;
  const question = isIncremental ? prompts.incremental : prompts.initial;

  const history = isIncremental
    ? [
        { role: 'assistant', content: `${prompts.previousLabel} ${previousSummary}` },
        ...conversationHistory,
      ]
    : conversationHistory;

  let deviceFingerprint: string | undefined;
  try {
    deviceFingerprint = await getDeviceFingerprint();
  } catch {
    // 요약 요청은 quota를 건너뛰므로(p_skip_quota) fingerprint는 서버 계약상 선택값
  }

  const { data, error } = await supabase.functions.invoke('ask-question', {
    body: {
      question,
      conversationHistory: history,
      isSummaryRequest: true,
      deviceFingerprint,
      locale,
    },
  });

  if (error) {
    throw new SummaryError(error.message ?? '요약 요청에 실패했습니다.', error);
  }

  const parsed = parseResponse(AskQuestionResponseSchema, data, 'requestSummary');
  return parsed.answer;
}
