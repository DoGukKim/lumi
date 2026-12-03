-- 에러로 끝난 어시스턴트 메시지의 content·error_code 역할 분리:
-- content에는 실제로 받은 답변만 남기고, 화면 문구는 error_code로 정한다.

-- 1) 코드가 있는 에러는 모두 요청 단계 실패라 content가 항상 에러 문구였다 → 비운다
UPDATE `chat_messages` SET `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NOT NULL;--> statement-breakpoint

-- 2) 코드 없이 에러 문구를 content에 저장한 행 → 문구로 코드를 복원하고 content를 비운다 (과거 문구 포함).
--    문구와 일치하지 않는 행은 중간까지 받은 실제 답변이므로 그대로 둔다.
UPDATE `chat_messages` SET `error_code` = 'UNKNOWN', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` = '오류가 발생했습니다. 다시 시도해 주세요.';--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'STREAM_TIMEOUT', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` = '응답 시간이 초과되었습니다. 다시 시도해 주세요.';--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'STREAM_CONNECTION_ERROR', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` = '네트워크 연결을 확인해 주세요.';--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'AUTH_ERROR', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` IN (
    '인증에 실패했습니다. 다시 시도해 주세요.',
    '인증에 실패했습니다. 앱을 재시작해 주세요.'
  );--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'RATE_LIMIT', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` IN (
    '요청이 너무 빠릅니다. 잠시 후 다시 시도해 주세요.',
    '요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.'
  );--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'SERVER_ERROR', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` = '서버에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'PREMIUM_DAILY_LIMIT', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` = '오늘의 질문 횟수를 모두 사용했습니다. 내일 다시 이용해 주세요.';--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'FREE_QUOTA_EXHAUSTED', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` IN (
    '무료 사용 횟수를 모두 사용했습니다.',
    '무료 사용 횟수를 모두 사용했습니다. 프리미엄을 구독해 보세요.'
  );--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'DEVICE_VERIFICATION_FAILED', `content` = ''
WHERE `role` = 'assistant' AND `status` = 'error' AND `error_code` IS NULL
  AND `content` = '기기 확인에 실패했어요. 다시 시도해 주세요.';
