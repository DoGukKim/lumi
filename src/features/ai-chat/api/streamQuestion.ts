import { fetch as expoFetch } from 'expo/fetch';

import { env, getDeviceFingerprint, getDeviceLocale, Logger, supabase } from '@/shared';

import { DailyLimitError, QuotaExhaustedError, RateLimitError, ServerError } from '../model/types';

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

const TOKEN_EXPIRY_BUFFER_SECONDS = 60;

async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();

  Logger.log('[Auth] Session state:', {
    hasSession: !!data?.session,
    expiresAt: data?.session?.expires_at,
    nowSeconds: Math.floor(Date.now() / 1000),
    tokenPreview: data?.session?.access_token
      ? `${data.session.access_token.slice(0, 20)}...`
      : 'null',
  });

  if (data?.session) {
    const expiresAt = data.session.expires_at;
    const nowSeconds = Math.floor(Date.now() / 1000);
    const isValid = expiresAt && expiresAt - nowSeconds >= TOKEN_EXPIRY_BUFFER_SECONDS;

    if (isValid) return data.session.access_token;
    Logger.log('[Auth] Token expired or expiring soon, refreshing');
  }

  const { data: refreshData } = await supabase.auth.refreshSession();
  if (refreshData?.session?.access_token) return refreshData.session.access_token;

  Logger.log('[Auth] Refresh failed, attempting anonymous sign-in');
  const { data: anonData, error } = await supabase.auth.signInAnonymously();
  if (error || !anonData.session) {
    Logger.error('[Auth] All token acquisition methods failed', error?.message);
    return null;
  }
  return anonData.session.access_token;
}

async function fetchWithAuthRetry(
  url: string,
  body: string,
  signal?: AbortSignal,
): Promise<Response> {
  let accessToken = await getAccessToken();
  if (!accessToken) throw new Error('인증이 필요합니다.');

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
    const { data: refreshData } = await supabase.auth.refreshSession();

    if (refreshData?.session) {
      accessToken = refreshData.session.access_token;
    } else {
      Logger.log('[Auth] Refresh failed, creating new anonymous session');
      const { data: anonData, error } = await supabase.auth.signInAnonymously();
      if (error || !anonData.session) throw new Error('인증이 필요합니다.');
      accessToken = anonData.session.access_token;
    }

    response = await expoFetch(url, buildOptions(accessToken));

    if (response.status === 401) {
      const errorBody = await response
        .clone()
        .text()
        .catch(() => '');
      Logger.error('[Auth] Persistent 401 after retry. Response:', errorBody);
    }
  }

  return response;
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
    } catch {
      // Fingerprint is optional; proceed without it
    }

    const locale = getDeviceLocale();
    const body = JSON.stringify({
      question,
      conversationHistory,
      summary,
      verseContext,
      deviceFingerprint,
      locale,
    });

    const response = await fetchWithAuthRetry(url, body, signal);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const typedError = errorData as {
        error?: string;
        code?: string;
        usage?: number;
        limit?: number;
      };

      if (response.status === 403 && typedError.code === 'QUOTA_EXHAUSTED') {
        onError(new QuotaExhaustedError(typedError.usage ?? 0, typedError.limit ?? 10));
        return;
      }

      if (response.status === 429 && typedError.code === 'DAILY_LIMIT_EXCEEDED') {
        onError(new DailyLimitError(typedError.error));
        return;
      }

      if (response.status === 429) {
        onError(new RateLimitError(typedError.error));
        return;
      }

      if (response.status >= 500) {
        onError(new ServerError(typedError.error));
        return;
      }

      onError(new Error(typedError.error ?? 'AI 응답 요청에 실패했습니다.'));
      return;
    }

    // Read quota headers from response
    const quotaHeaders = {
      usage: parseInt(response.headers.get('X-Quota-Usage') ?? '', 10) || undefined,
      limit: parseInt(response.headers.get('X-Quota-Limit') ?? '', 10) || undefined,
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
