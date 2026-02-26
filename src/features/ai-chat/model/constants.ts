// --- Input ---
export const MAX_INPUT_CHARS = 1000;

// --- Streaming ---
export const STREAM_INACTIVITY_TIMEOUT_MS = 30_000; // 마지막 데이터 수신 후 비활성 기준
export const MIN_SEND_INTERVAL_MS = 2_000;

// --- Conversation context ---
export const SUMMARY_INITIAL_THRESHOLD = 30; // 최초 요약: 15턴(30메시지)
export const SUMMARY_UPDATE_INTERVAL = 20; // 이후 갱신: 10턴(20메시지)마다
export const MAX_CONTEXT_MESSAGES = 10;

// --- Scroll ---
export const SCROLL_THRESHOLD = 100;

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
export const ERROR_AUTH = '인증에 실패했습니다. 앱을 재시작해 주세요.';
export const ERROR_GENERIC = '오류가 발생했습니다. 다시 시도해 주세요.';
export const ERROR_DAILY_LIMIT = '오늘의 질문 횟수를 모두 사용했습니다. 내일 다시 이용해 주세요.';
export const ERROR_RATE_LIMIT = '요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.';
export const ERROR_SERVER = '서버에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';
export const ERROR_QUOTA_EXHAUSTED = `무료 사용 횟수를 모두 사용했습니다.`;
export const ERROR_PARTIAL_INTERRUPTED = '응답이 중단되었습니다.';

// --- Free tier quota ---
export const FREE_CHAT_LIMIT = 5;

// --- Feedback ---
export const FEEDBACK_TOAST = '피드백 감사해요! 더 따뜻한 루미가 될게요.';
export const FEEDBACK_ERROR_TOAST = '피드백 전송에 실패했어요. 다시 시도해 주세요.';
export const COPY_TOAST = '클립보드에 응답을 복사했어요';

// --- Interrupted ---
export const INTERRUPTED_MESSAGE = '대화가 중단되었습니다';

// --- Early Chatroom ---
export const EARLY_CHAT_TITLE = '샬롬, 무엇을 도와드릴까요?';

export const EARLY_CHAT_ACTIONS = [
  {
    id: 'core-meaning',
    label: '말씀의 의미가 궁금해요 🤔',
    buildPrompt: (bookName: string, chapter: number, verse: number) =>
      `${bookName} ${chapter}장 ${verse}절의 핵심 의미를 알려주세요.`,
  },
  {
    id: 'verse-context',
    label: '말씀의 배경이 궁금해요 📖',
    buildPrompt: (bookName: string, chapter: number, verse: number) =>
      `${bookName} ${chapter}장 ${verse}절의 배경과 문맥을 알려주세요.`,
  },
  {
    id: 'life-application',
    label: '말씀을 삶에 어떻게 적용할 수 있을까요? 🕊️',
    buildPrompt: (bookName: string, chapter: number, verse: number) =>
      `${bookName} ${chapter}장 ${verse}절을 내 삶에 어떻게 적용할 수 있을까요?`,
  },
  {
    id: 'prayer',
    label: '이 말씀으로 함께 기도해요 🙏',
    buildPrompt: (bookName: string, chapter: number, verse: number) =>
      `${bookName} ${chapter}장 ${verse}절을 바탕으로 함께 기도하고 싶어요.`,
  },
] as const;
