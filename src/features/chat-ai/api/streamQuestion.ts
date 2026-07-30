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
  NetworkError,
  PremiumDailyLimitError,
  RateLimitError,
  ServerError,
} from '../model/types';
import { getAccessToken } from './auth';

const ErrorResponseSchema = z.object({
  error: z.string().optional(),
  code: z.string().optional(),
});

// expo/fetch는 네트워크 실패를 표준 fetch(TypeError)와 다르게 전달한다:
//  - 요청 단계 실패: 'fetch failed: ' 접두어의 내부 FetchError로 래핑 (클래스가 export되지 않아 instanceof 불가)
//  - 스트리밍 중 실패: 네이티브 localizedDescription을 담은 일반 Error — OS 언어에 따라 문구가 달라짐
// 1차 판별은 기기 연결 상태 조회(ground truth)로 하고, 아래 패턴은 조회 불가 시의 보조 휴리스틱.
// 패턴은 이 파일의 catch에 도달하는 경로가 검증된 메시지만 유지한다
// (요청 단계 에러는 전부 'fetch failed'로 래핑되므로 개별 네이티브 요청 에러 문구는 불필요).
const NETWORK_ERROR_MESSAGE_PATTERNS = [
  'fetch failed', // 요청 단계 전체 (DNS·연결·TLS 포함) — expo/fetch 래퍼 접두어, 로케일 무관
  'failed to fetch', // 웹 실행 시 브라우저 fetch (fetch.web.ts는 래핑 없이 globalThis.fetch 노출)
  'connection reset', // Android 스트리밍 중 SocketException (Java 예외 메시지는 비현지화)
  'software caused connection abort', // Android 스트리밍 중 연결 유실 (ECONNABORTED)
  'network connection was lost', // iOS 스트리밍 중 NSURLErrorNetworkConnectionLost (영어 로케일)
  'internet connection appears to be offline', // iOS 스트리밍 중 NSURLErrorNotConnectedToInternet (영어 로케일)
  '인터넷 연결', // iOS 스트리밍 중 NSURLError 한국어 로케일
  '네트워크 연결', // iOS 스트리밍 중 NSURLError 한국어 로케일
] as const;

function matchesNetworkErrorMessage(error: Error): boolean {
  const msg = error.message.toLowerCase();
  return NETWORK_ERROR_MESSAGE_PATTERNS.some((pattern) => msg.includes(pattern));
}

/** 기기 연결 상태 ground truth 조회. 네이티브 모듈 미탑재(리빌드 전 dev client)·조회 실패 시 오프라인 확정 불가로 false. */
async function getIsDeviceOffline(): Promise<boolean> {
  try {
    const Network = await import('expo-network');
    const state = await Network.getNetworkStateAsync();
    return state.isConnected === false || state.isInternetReachable === false;
  } catch {
    return false;
  }
}

/** 스트림 도중 던져진 원인 불명 에러를 소비처(useStreamChat)가 instanceof로 판별할 타입으로 분류 */
async function classifyStreamError(error: unknown): Promise<Error> {
  if (await getIsDeviceOffline()) {
    return new NetworkError(undefined, error, true);
  }
  if (error instanceof Error && matchesNetworkErrorMessage(error)) {
    return new NetworkError(undefined, error);
  }
  return error instanceof Error ? error : new Error('알 수 없는 오류가 발생했습니다.');
}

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
    // 의도적 중단(사용자 stop·백그라운드 전환·inactivity timeout)은 에러로 처리하지 않는다.
    // expo/fetch는 중단 시 표준 AbortError가 아닌 네이티브 취소 메시지를 던지므로 signal 상태로 판별.
    if (signal?.aborted) return;
    onError(await classifyStreamError(error));
  }
}
