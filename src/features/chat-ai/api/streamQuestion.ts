import { fetch as expoFetch } from 'expo/fetch';
import Purchases from 'react-native-purchases';
import { z } from 'zod';

import { fetchSubscriptionStatus } from '@/entities/subscription';
import { supabase } from '@/shared/api';
import { DEFAULT_LOCALE, env } from '@/shared/config';
import { AppError, getDeviceFingerprint, getDeviceLocale, Logger } from '@/shared/lib';

import { addAIChatBreadcrumb, captureAIChatError } from '../model/chatSentry';
import { getAccessToken } from './auth';
import {
  DeviceVerificationError,
  FreeQuotaExhaustedError,
  PremiumDailyLimitError,
  RateLimitError,
  ServerError,
  StreamConnectionError,
} from './errors';

const ASK_QUESTION_URL = `${env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/ask-question`;

const SSE_DATA_PREFIX = 'data: ';
const SSE_DONE = '[DONE]';

const ErrorResponseSchema = z.object({
  error: z.string().optional(),
  code: z.string().optional(),
});
type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

interface QuotaHeaders {
  usage?: number;
  limit?: number;
  isPremium: boolean;
}

interface StreamQuestionParams {
  question: string;
  conversationHistory?: { role: string; content: string }[];
  summary?: string | null;
  verseContext?: string | null;
  signal?: AbortSignal;
  onChunk: (text: string) => void;
  onDone: (headers?: QuotaHeaders) => void;
  onError: (error: Error) => void;
  onActivity?: () => void; // 청크 수신마다 호출 (keepalive 포함)
}

// --- 요청 조립 ---

type AskQuestionBodyParams = Pick<
  StreamQuestionParams,
  'question' | 'conversationHistory' | 'summary' | 'verseContext'
>;

// 조회 실패 시 무료로 간주
async function checkIsSubscriber(): Promise<boolean> {
  try {
    return (await fetchSubscriptionStatus()) === 'active';
  } catch {
    return false;
  }
}

async function resolveDeviceFingerprint(): Promise<string | undefined> {
  const isSubscriber = await checkIsSubscriber();

  if (isSubscriber) {
    // 구독자: 한도가 uid 기준이라 불필요. 서버가 무료로 판정하는 경우(구독 만료 직후 등)를 대비해 있으면 첨부
    return getDeviceFingerprint().catch(() => undefined);
  }

  // 무료: 쿼터가 fingerprint 기준이라 필수 — 못 얻으면 요청 전에 차단
  try {
    return await getDeviceFingerprint();
  } catch (fingerprintError) {
    throw new DeviceVerificationError(undefined, fingerprintError);
  }
}

async function buildAskQuestionBody({
  question,
  conversationHistory,
  summary,
  verseContext,
}: AskQuestionBodyParams): Promise<string> {
  const deviceFingerprint = await resolveDeviceFingerprint();

  let revenueCatAppUserId: string | undefined;
  try {
    revenueCatAppUserId = await Purchases.getAppUserID();
  } catch {
    // RevenueCat이 아직 초기화되지 않은 상태 — appUserId 없이 진행
  }

  return JSON.stringify({
    question,
    conversationHistory,
    summary,
    verseContext,
    deviceFingerprint,
    locale: getDeviceLocale() ?? DEFAULT_LOCALE,
    revenueCatAppUserId,
  });
}

// --- 인증 재시도 fetch ---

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

// --- 응답 해석 ---

// 프리미엄 응답은 X-Quota-Limit이 빈 문자열(NULL)로 내려옴 — NaN은 소비처의
// != null 가드를 통과해 quota store를 오염시키므로 undefined로 정규화
function parseQuotaHeader(value: string | null): number | undefined {
  const parsed = parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function readQuotaHeaders(response: Response): QuotaHeaders {
  return {
    usage: parseQuotaHeader(response.headers.get('X-Quota-Usage')),
    limit: parseQuotaHeader(response.headers.get('X-Quota-Limit')),
    isPremium: response.headers.get('X-Is-Premium') === 'true',
  };
}

/** 실패 응답(!ok) 본문을 소비처(useStreamChat)가 instanceof로 판별할 타입으로 변환 */
async function readAskQuestionError(response: Response): Promise<Error> {
  const raw: unknown = await response.json().catch(() => ({}));
  const parsed = ErrorResponseSchema.safeParse(raw);
  const errorData: ErrorResponse = parsed.success ? parsed.data : {};

  // 클라이언트는 프리미엄으로 알지만 서버가 무료로 판정한 불일치 대비 방어선
  if (response.status === 400 && errorData.code === 'FINGERPRINT_REQUIRED') {
    return new DeviceVerificationError(errorData.error);
  }

  if (response.status === 403 && errorData.code === 'FREE_QUOTA_EXHAUSTED') {
    return new FreeQuotaExhaustedError();
  }

  if (response.status === 429 && errorData.code === 'PREMIUM_DAILY_LIMIT') {
    return new PremiumDailyLimitError(errorData.error);
  }

  if (response.status === 429) {
    return new RateLimitError(errorData.error);
  }

  if (response.status >= 500) {
    return new ServerError(errorData.error);
  }

  return new Error(errorData.error ?? 'AI 응답 요청에 실패했습니다.');
}

// --- SSE 파싱 ---

/** SSE 라인에서 data payload 추출. data 라인이 아니면 null. */
function parseSseDataLine(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith(SSE_DATA_PREFIX)) return null;
  return trimmed.slice(SSE_DATA_PREFIX.length);
}

/** 토큰은 JSON 문자열로 인코딩돼 오지만, 인코딩되지 않은 원문도 그대로 허용 */
function decodeSseChunk(data: string): string {
  try {
    const parsed: unknown = JSON.parse(data);
    return typeof parsed === 'string' ? parsed : data;
  } catch {
    return data;
  }
}

/** @returns [DONE] 수신 여부 — true면 남은 라인은 처리하지 않는다 */
function emitSseLines(lines: string[], onChunk: (text: string) => void): boolean {
  for (const line of lines) {
    const data = parseSseDataLine(line);
    if (data === null) continue;
    if (data === SSE_DONE) return true;
    onChunk(decodeSseChunk(data));
  }
  return false;
}

/** 스트림을 라인 단위로 소비. [DONE] 수신 또는 스트림 종료 시 반환. */
async function readSseStream(
  body: NonNullable<Response['body']>,
  onChunk: (text: string) => void,
  onActivity?: () => void,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    onActivity?.();

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    if (emitSseLines(lines, onChunk)) return;
  }
}

/** ReadableStream 미지원 환경 폴백 — 본문 전체를 한 번에 파싱 */
function readSseText(text: string, onChunk: (text: string) => void): void {
  emitSseLines(text.split('\n'), onChunk);
}

// --- 에러 분류 ---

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
  // 요청 조립 단계에서 이미 분류된 에러는 오프라인 판정으로 덮어쓰지 않는다
  if (error instanceof DeviceVerificationError) {
    return error;
  }
  if (await getIsDeviceOffline()) {
    return new StreamConnectionError(undefined, error, true);
  }
  if (error instanceof Error && matchesNetworkErrorMessage(error)) {
    return new StreamConnectionError(undefined, error);
  }
  return error instanceof Error ? error : new Error('알 수 없는 오류가 발생했습니다.');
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
    const body = await buildAskQuestionBody({
      question,
      conversationHistory,
      summary,
      verseContext,
    });

    const response = await fetchWithAuthRetry(ASK_QUESTION_URL, body, signal);

    if (!response.ok) {
      onError(await readAskQuestionError(response));
      return;
    }

    const quotaHeaders = readQuotaHeaders(response);

    if (response.body) {
      await readSseStream(response.body, onChunk, onActivity);
    } else {
      Logger.log('[StreamChat] ReadableStream not available');
      readSseText(await response.text(), onChunk);
    }

    onDone(quotaHeaders);
  } catch (error) {
    // 의도적 중단(사용자 stop·백그라운드 전환·inactivity timeout)은 에러로 처리하지 않는다.
    // expo/fetch는 중단 시 표준 AbortError가 아닌 네이티브 취소 메시지를 던지므로 signal 상태로 판별.
    if (signal?.aborted) return;
    onError(await classifyStreamError(error));
  }
}
