-- 에러 코드 rename: 기기에 저장된 과거 메시지의 error_code 값을 새 어휘로 보정
UPDATE `chat_messages` SET `error_code` = 'FREE_QUOTA_EXHAUSTED' WHERE `error_code` = 'QUOTA_EXHAUSTED';--> statement-breakpoint
UPDATE `chat_messages` SET `error_code` = 'PREMIUM_DAILY_LIMIT' WHERE `error_code` = 'DAILY_LIMIT';
