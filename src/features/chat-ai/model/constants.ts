import type { MessageErrorCode } from '@/entities/chat';
import { formatVerseReference } from '@/entities/verse';

// --- 스트리밍 ---
export const STREAM_INACTIVITY_TIMEOUT_MS = 30_000;
export const MIN_SEND_INTERVAL_MS = 2_000;
// 청크를 화면에 반영하는 최소 간격. 반영할 때마다 마크다운 전체를 다시 그려 답변이 길수록 비용이 커지므로
// 기기 주사율과 무관하게 초당 최대 20회로 제한한다.
export const STREAM_FLUSH_INTERVAL_MS = 50;

export const CONTEXT_WINDOW_MIN = 8;
export const CONTEXT_WINDOW_MAX = 10;
export const SUMMARY_INTERVAL = 8;
// 한 번의 요약에 넣는 메시지 수의 상한. 미요약분이 이보다 많으면 최근 것만 요약하고 그 이전은 버린다.
// 서버 MAX_SUMMARY_HISTORY_LENGTH(40) 이내여야 한다 (기존 요약 1건이 앞에 붙는다).
export const MAX_SUMMARY_REQUEST_MESSAGES = 30;

// --- 로딩 메시지 ---
export const LOADING_MESSAGES: readonly string[] = [
  '기도하는 마음으로 답변을 생각하고 있어요',
  '성경 말씀을 찾아보고 있어요',
  '정성스럽게 답변을 적고 있어요',
  '마음을 담아 답변을 준비하고 있어요',
  '말씀 속에서 은혜를 발견하고 있어요',
  '묵상의 깊이를 더해 답변을 다듬고 있어요',
] as const;

export const LOADING_INTERVAL_MS = 5000;

// --- 에러 메시지 ---
export const ERROR_TIMEOUT = '응답 시간이 초과되었습니다. 다시 시도해 주세요.';
export const ERROR_NETWORK = '네트워크 연결을 확인해 주세요.';
export const ERROR_AUTH = '인증에 실패했습니다. 다시 시도해 주세요.';
export const ERROR_GENERIC = '오류가 발생했습니다. 다시 시도해 주세요.';
export const ERROR_PREMIUM_DAILY_LIMIT =
  '오늘의 질문 횟수를 모두 사용했습니다. 내일 다시 이용해 주세요.';
export const ERROR_RATE_LIMIT = '요청이 너무 빠릅니다. 잠시 후 다시 시도해 주세요.';
export const ERROR_SERVER = '서버에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';
export const ERROR_FREE_QUOTA_EXHAUSTED = `무료 사용 횟수를 모두 사용했습니다.`;
export const ERROR_DEVICE_VERIFICATION = '기기 확인에 실패했어요. 다시 시도해 주세요.';
export const ERROR_PARTIAL_INTERRUPTED = '응답이 중단되었습니다.';
export const ERROR_BACKGROUND_INTERRUPTED = '앱이 백그라운드로 전환되어 응답이 중단되었습니다.';
export const ERROR_NAVIGATION_INTERRUPTED = '화면을 이탈해 응답이 중단되었습니다.';
export const ERROR_ROOM_CHANGED_INTERRUPTED = '대화방이 바뀌어 응답이 중단되었습니다.';

/** 에러로 끝난 어시스턴트 메시지에 받은 답변이 없을 때 대신 보여줄 문구 */
export const ERROR_MESSAGE_BY_CODE: Record<MessageErrorCode, string> = {
  DEVICE_VERIFICATION_FAILED: ERROR_DEVICE_VERIFICATION,
  FREE_QUOTA_EXHAUSTED: ERROR_FREE_QUOTA_EXHAUSTED,
  PREMIUM_DAILY_LIMIT: ERROR_PREMIUM_DAILY_LIMIT,
  RATE_LIMIT: ERROR_RATE_LIMIT,
  SERVER_ERROR: ERROR_SERVER,
  AUTH_ERROR: ERROR_AUTH,
  STREAM_CONNECTION_ERROR: ERROR_NETWORK,
  STREAM_TIMEOUT: ERROR_TIMEOUT,
  STREAM_INCOMPLETE: ERROR_GENERIC,
  UNKNOWN: ERROR_GENERIC,
};

// --- 피드백 ---
export const FEEDBACK_TOAST = '피드백 감사해요! 더 따뜻한 루미가 될게요.';
export const FEEDBACK_ERROR_TOAST = '피드백 전송에 실패했어요. 다시 시도해 주세요.';
export const COPY_TOAST = '클립보드에 응답을 복사했어요';

// --- 대화 시작 화면 ---
export const EARLY_CHAT_TITLE = '샬롬, 무엇을 도와드릴까요?';

export const EARLY_CHAT_ACTIONS = [
  {
    id: 'theological-meaning',
    label: '말씀의 깊은 의미가 궁금해요 🤔',
    buildPrompt: (bookName: string, chapter: number, verse: number) =>
      `${formatVerseReference({ bookName, chapter, verse }, 'full')}의 표면적인 뜻을 넘어, 기독교 핵심 교리와 연결된 깊은 신학적, 영적 의미를 설명해주세요.`,
  },
  {
    id: 'historical-context',
    label: '말씀의 배경이 궁금해요 📖',
    buildPrompt: (bookName: string, chapter: number, verse: number) =>
      `${formatVerseReference({ bookName, chapter, verse }, 'full')}에서 구체적으로 어떤 상황이 벌어지고 있는지 상황적 배경을 설명해주세요. 누가 누구에게, 어떤 심정이나 이유로 이런 말이나 행동을 하고 있는지 성경 속 이야기의 맥락을 짚어주세요.`,
  },
  {
    id: 'life-application',
    label: '말씀을 삶에 어떻게 적용할 수 있을까요? 🕊️',
    buildPrompt: (bookName: string, chapter: number, verse: number) =>
      `${formatVerseReference({ bookName, chapter, verse }, 'full')}의 가르침을 일상에서 어떻게 구체적으로 실천하고 적용할 수 있을지 제안해 주세요.`,
  },
] as const;
