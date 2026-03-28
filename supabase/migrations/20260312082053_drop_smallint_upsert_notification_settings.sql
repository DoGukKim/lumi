-- smallint 오버로드를 삭제하여 PGRST203 모호성 해결
-- 중복 푸시 토큰 정리 로직이 포함된 integer 오버로드를 유지
DROP FUNCTION IF EXISTS public.upsert_notification_settings(
  boolean, smallint, smallint, smallint, text, text, text
);
