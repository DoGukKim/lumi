import { fetch as expoFetch } from 'expo/fetch';
import Purchases from 'react-native-purchases';
import { z } from 'zod';

import { getIsPremium } from '@/entities/subscription';
import { supabase } from '@/shared/api';
import { DEFAULT_LOCALE, env } from '@/shared/config';
import { AppError, getDeviceFingerprint, getDeviceLocale, Logger } from '@/shared/lib';

import { addAIChatBreadcrumb, captureAIChatError } from '../model/chatSentry';
import {
  DeviceVerificationError,
  FreeQuotaExhaustedError,
  PremiumDailyLimitError,
  RateLimitError,
  ServerError,
} from '../model/types';
import { getAccessToken } from './auth';

const ErrorResponseSchema = z.object({
  error: z.string().optional(),
  code: z.string().optional(),
});

interface StreamQuestionParams {
  question: string;
  conversationHistory?: { role: string; content: string }[];
  summary?: string | null;
  verseContext?: string | null;
  signal?: AbortSignal;
  onChunk: (text: string) => void;
  onDone: (headers?: { usage?: number; limit?: number; isPremium?: boolean }) => void;
  onError: (error: Error) => void;
  onActivity?: () => void; // 청크 수신마다 호출 (keepalive 포함)
}

async function fetchWithAuthRetry(
  url: string,
  body: string,
  signal?: AbortSignal,
): Promise<Response> {
  let accessToken = await getAccessToken();

  const buildOptions = (token: string) => ({
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      apikey: env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    },
    body,
    signal,
  });

  let response = await expoFetch(url, buildOptions(accessToken));

  if (response.status === 401) {
    const firstErrorBody = await response
      .clone()
      .text()
      .catch(() => '');
    Logger.warn('[Auth] 401 received, retrying with fresh token. Response:', firstErrorBody);
    addAIChatBreadcrumb('401 received, retrying with fresh token', { firstErrorBody });
    const { data: refreshData } = await supabase.auth.refreshSession();

    if (refreshData?.session) {
      accessToken = refreshData.session.access_token;
    } else {
      Logger.error('[Auth] Refresh failed, unable to recover session');
      captureAIChatError('stream', new Error('Session refresh failed during stream'));
      throw new AppError('인증이 필요합니다.', 'AUTH_ERROR');
    }

    response = await expoFetch(url, buildOptions(accessToken));

    if (response.status === 401) {
      const errorBody = await response
        .clone()
        .text()
        .catch(() => '');
      Logger.error('[Auth] Persistent 401 after retry. Response:', errorBody);
      captureAIChatError('stream', new Error('Persistent 401 after token refresh'), { errorBody });
    }
  }

  return response;
}

// 프리미엄 응답은 X-Quota-Limit이 빈 문자열(NULL)로 내려옴 — NaN은 소비처의
// != null 가드를 통과해 quota store를 오염시키므로 undefined로 정규화
function parseQuotaHeader(value: string | null): number | undefined {
  const parsed = parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export async function streamQuestion({
  question,
  conversationHistory,
  summary,
  verseContext,
  signal,
  onChunk,
  onDone,
  onError,
  onActivity,
}: StreamQuestionParams): Promise<void> {
  try {
    const url = `${env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/ask-question`;

    let deviceFingerprint: string | undefined;
    try {
      deviceFingerprint = await getDeviceFingerprint();
    } catch (fingerprintError) {
      // 무료 사용자: fingerprint 없이는 서버가 400(FINGERPRINT_REQUIRED) — 네트워크 진입 전 fail fast
      if (!getIsPremium()) {
        onError(new DeviceVerificationError(undefined, fingerprintError));
        return;
      }
      // 프리미엄: 한도가 auth.uid() 기준으로 집계되므로 fingerprint 없이 진행
    }

    let revenueCatAppUserId: string | undefined;
    try {
      revenueCatAppUserId = await Purchases.getAppUserID();
    } catch {
      // RevenueCat not configured yet — proceed without it
    }

    const locale = getDeviceLocale() ?? DEFAULT_LOCALE;
    const body = JSON.stringify({
      question,
      conversationHistory,
      summary,
      verseContext,
      deviceFingerprint,
      locale,
      revenueCatAppUserId,
    });

    const response = await fetchWithAuthRetry(url, body, signal);

    if (!response.ok) {
      const raw = await response.json().catch(() => ({}));
      const parsed = ErrorResponseSchema.safeParse(raw);
      const errorData = parsed.success ? parsed.data : {};

      // 클라이언트는 프리미엄으로 알지만 서버가 무료로 판정한 불일치 대비 방어선
      if (response.status === 400 && errorData.code === 'FINGERPRINT_REQUIRED') {
        onError(new DeviceVerificationError(errorData.error));
        return;
      }

      if (response.status === 403 && errorData.code === 'FREE_QUOTA_EXHAUSTED') {
        onError(new FreeQuotaExhaustedError());
        return;
      }

      if (response.status === 429 && errorData.code === 'PREMIUM_DAILY_LIMIT') {
        onError(new PremiumDailyLimitError(errorData.error));
        return;
      }

      if (response.status === 429) {
        onError(new RateLimitError(errorData.error));
        return;
      }

      if (response.status >= 500) {
        onError(new ServerError(errorData.error));
        return;
      }

      onError(new Error(errorData.error ?? 'AI 응답 요청에 실패했습니다.'));
      return;
    }

    // Read quota headers from response
    const quotaHeaders = {
      usage: parseQuotaHeader(response.headers.get('X-Quota-Usage')),
      limit: parseQuotaHeader(response.headers.get('X-Quota-Limit')),
      isPremium: response.headers.get('X-Is-Premium') === 'true',
    };

    const reader = response.body?.getReader();

    if (reader) {
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        onActivity?.();

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const data = trimmed.slice(6);
          if (data === '[DONE]') {
            onDone(quotaHeaders);
            return;
          }

          try {
            onChunk(JSON.parse(data));
          } catch {
            onChunk(data);
          }
        }
      }

      onDone(quotaHeaders);
    } else {
      Logger.log('[StreamChat] ReadableStream not available, falling back to text()');
      const text = await response.text();
      const lines = text.split('\n');

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;

        const data = trimmed.slice(6);
        if (data === '[DONE]') break;

        try {
          onChunk(JSON.parse(data));
        } catch {
          onChunk(data);
        }
      }

      onDone(quotaHeaders);
    }
  } catch (error) {
    const err = error as Error;
    if (err.name === 'AbortError' || err.message?.includes('aborted')) {
      return;
    }
    onError(error instanceof Error ? error : new Error('알 수 없는 오류가 발생했습니다.'));
  }
}
