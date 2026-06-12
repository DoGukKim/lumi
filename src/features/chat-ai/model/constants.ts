import { formatVerseReference } from '@/entities/verse';

// --- Streaming ---
export const STREAM_INACTIVITY_TIMEOUT_MS = 30_000; // 마지막 데이터 수신 후 비활성 기준
export const MIN_SEND_INTERVAL_MS = 2_000;

// --- Conversation context ---
// 컨텍스트 = [summary] + [최근 sent 메시지 윈도우]. 윈도우는 "미요약 backlog"(= summary가
// 아직 덮지 못한 sent 메시지 수)를 덮도록 동적으로 확장하되 [MIN, MAX]로 클램프한다.
// backlog ≤ MAX인 한 summary∪window가 전체를 빠짐없이 덮으므로(무손실), 요약이 비동기로
// 늦어도 backlog가 MAX를 넘기 전까지는 손실이 없다.
// 무손실 슬랙 = (MAX + 2 − SUMMARY_INTERVAL) / 2 턴 (최초·갱신 동일).
export const CONTEXT_WINDOW_MIN = 8; // 평소 윈도우(=4턴) 및 backlog가 작을 때의 하한
// 하드 캡 = 서버 ask-question의 MAX_HISTORY_LENGTH (리모트 Edge Function — 소스는 리포에 없음, CLAUDE.md Common Gotchas 참고).
// 서버는 conversationHistory.length > 이 값이면 400으로 거부하므로 반드시 동기화할 것.
export const CONTEXT_WINDOW_MAX = 10;
// 최초/갱신 공통 요약 트리거 간격: 미요약 sent 메시지가 이 수에 도달하면 요약 발사.
export const SUMMARY_INTERVAL = 8; // 4턴(8메시지)마다
// 요약 실패가 누적돼 미요약분이 폭증할 때 요약 요청 history의 안전 캡 (서버 MAX_SUMMARY_HISTORY_LENGTH=40 미만)
export const MAX_SUMMARY_REQUEST_MESSAGES = 30;

// --- Loading messages ---
export const LOADING_MESSAGES: readonly string[] = [
  '기도하는 마음으로 답변을 생각하고 있어요',
  '성경 말씀을 찾아보고 있어요',
  '정성스럽게 답변을 적고 있어요',
  '마음을 담아 답변을 준비하고 있어요',
  '말씀 속에서 은혜를 발견하고 있어요',
  '묵상의 깊이를 더해 답변을 다듬고 있어요',
] as const;

export const LOADING_INTERVAL_MS = 5000;

// --- Error messages ---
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

// --- Feedback ---
export const FEEDBACK_TOAST = '피드백 감사해요! 더 따뜻한 루미가 될게요.';
export const FEEDBACK_ERROR_TOAST = '피드백 전송에 실패했어요. 다시 시도해 주세요.';
export const COPY_TOAST = '클립보드에 응답을 복사했어요';

// --- Early Chatroom ---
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
