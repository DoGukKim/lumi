import { fetch as expoFetch } from 'expo/fetch';
import { z } from 'zod';

import { fetchSubscriptionStatus } from '@/entities/subscription';
import { DEFAULT_LOCALE, env } from '@/shared/config';
import { AppError, getDeviceFingerprint, getDeviceLocale, Logger } from '@/shared/lib';

import { addAIChatBreadcrumb } from '../model/chatSentry';
import { getAccessToken, refreshAccessToken } from './auth';
import {
  DeviceVerificationError,
  FreeQuotaExhaustedError,
  PremiumDailyLimitError,
  RateLimitError,
  ServerError,
  StreamConnectionError,
  StreamIncompleteError,
} from './errors';

const ASK_QUESTION_URL = `${env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/ask-question`;

const SSE_DATA_PREFIX = 'data: ';
const SSE_DONE = '[DONE]';

const ErrorResponseSchema = z.object({
  error: z.string().optional(),
  code: z.string().optional(),
});
type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

const SseErrorPayloadSchema = z.object({ error: z.unknown().refine(Boolean) });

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
  onDone: () => void;
  onError: (error: Error) => void;
  onActivity?: () => void; // 청크 수신마다 호출 (keepalive 포함)
  onQuota?: (headers: QuotaHeaders) => void; // 스트림 종료 후 호출 (성공·실패·중단 모두) — 서버가 요청 시작 시 이미 차감하므로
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

  return JSON.stringify({
    question,
    conversationHistory,
    summary,
    verseContext,
    deviceFingerprint,
    locale: getDeviceLocale() ?? DEFAULT_LOCALE,
  });
}

// --- 인증 재시도 fetch ---

function postWithToken(url: string, body: string, token: string, signal?: AbortSignal) {
  return expoFetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      apikey: env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    },
    body,
    signal,
  });
}

async function fetchWithAuthRetry(
  url: string,
  body: string,
  signal?: AbortSignal,
): Promise<Response> {
  const response = await postWithToken(url, body, await getAccessToken(), signal);
  if (response.status !== 401) return response;

  const firstErrorBody = await response.text().catch(() => '');
  Logger.warn('[Auth] 401 received, retrying with fresh token. Response:', firstErrorBody);
  addAIChatBreadcrumb('401 received, retrying with fresh token', { firstErrorBody });

  const retried = await postWithToken(url, body, await refreshAccessToken(), signal);
  if (retried.status !== 401) return retried;

  const errorBody = await retried.text().catch(() => '');
  Logger.error('[Auth] Persistent 401 after retry. Response:', errorBody);
  addAIChatBreadcrumb('Persistent 401 after token refresh', { errorBody });
  throw new AppError('인증이 필요합니다.', 'AUTH_ERROR');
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

function parseJsonOrRaw(data: string): unknown {
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}

/**
 * 토큰은 JSON 문자열로 인코딩돼 오지만, 인코딩되지 않은 원문도 그대로 허용.
 * 그 외 JSON 값은 답변 내용이 아니므로 화면에 내보내지 않는다.
 * @returns 표시할 텍스트, 없으면 null
 * @throws {StreamIncompleteError} 서버가 본문으로 에러를 알린 경우
 */
function decodeSseChunk(data: string): string | null {
  const parsed = parseJsonOrRaw(data);
  if (SseErrorPayloadSchema.safeParse(parsed).success) {
    throw new StreamIncompleteError();
  }
  return typeof parsed === 'string' ? parsed : null;
}

/** @returns [DONE] 수신 여부 — true면 남은 라인은 처리하지 않는다 */
function emitSseLines(lines: string[], onChunk: (text: string) => void): boolean {
  for (const line of lines) {
    const data = parseSseDataLine(line);
    if (data === null) continue;
    if (data === SSE_DONE) return true;

    const text = decodeSseChunk(data);
    if (text !== null) onChunk(text);
  }
  return false;
}

/**
 * 스트림을 라인 단위로 소비. [DONE] 수신 시 반환.
 * @throws {StreamIncompleteError} [DONE] 없이 스트림이 끝난 경우 — 서버는 정상 완료 시에만 [DONE]을 보낸다
 */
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
    if (done) {
      if (emitSseLines([buffer + decoder.decode()], onChunk)) return;
      throw new StreamIncompleteError();
    }
    onActivity?.();

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    if (emitSseLines(lines, onChunk)) return;
  }
}

/** ReadableStream 미지원 환경 폴백 — 본문 전체를 한 번에 파싱 */
function readSseText(text: string, onChunk: (text: string) => void): void {
  if (!emitSseLines(text.split('\n'), onChunk)) {
    throw new StreamIncompleteError();
  }
}

// --- 에러 분류 ---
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
  onQuota,
}: StreamQuestionParams): Promise<void> {
  let quotaHeaders: QuotaHeaders | undefined;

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

    quotaHeaders = readQuotaHeaders(response);

    if (response.body) {
      await readSseStream(response.body, onChunk, onActivity);
    } else {
      Logger.log('[StreamChat] ReadableStream not available');
      readSseText(await response.text(), onChunk);
    }

    onDone();
  } catch (error) {
    // 의도적 중단(사용자 stop·백그라운드 전환·inactivity timeout)은 에러로 처리하지 않는다.
    // expo/fetch는 중단 시 표준 AbortError가 아닌 네이티브 취소 메시지를 던지므로 signal 상태로 판별.
    if (signal?.aborted) return;
    onError(await classifyStreamError(error));
  } finally {
    if (quotaHeaders) onQuota?.(quotaHeaders);
  }
}
