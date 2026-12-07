-- send-notifications v23부터 get_notification_targets(20261207052654)를 사용 — 기존 RPC 제거.
-- 참조 객체 확인 완료: DB 함수·cron·코드에서 참조 없음
DROP FUNCTION public.get_enabled_users_with_tokens();
