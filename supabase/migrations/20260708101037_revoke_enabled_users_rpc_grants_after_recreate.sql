-- 함수 재생성(20260708095202, 20260708100955)이 default privileges로 anon/authenticated
-- EXECUTE를 재부여함 — 20260630080118과 동일하게 회수 (푸시 토큰 노출 방지, service_role 전용).
-- REVOKE ALL FROM PUBLIC은 default privileges의 명시적 role grant를 제거하지 못함.
REVOKE EXECUTE ON FUNCTION public.get_enabled_users_with_tokens() FROM anon, authenticated;