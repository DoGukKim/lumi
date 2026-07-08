-- get_enabled_users_with_tokens 반환에 notification_settings.updated_at 추가 (v20 원장 판정용)
-- 마지막 설정 변경 이전에 예약된 세그먼트는 발송/유실 집계에서 제외해야 함 —
-- 신규 활성화·설정 변경 직후의 팬텀 메이크업 발송과 expired 오탐을 방지
-- (v19는 추가 컬럼을 읽지 않으므로 배포 순서상 무해; 반환 타입 변경이라 DROP 후 CREATE)
DROP FUNCTION public.get_enabled_users_with_tokens();

CREATE FUNCTION public.get_enabled_users_with_tokens()
RETURNS TABLE(user_id uuid, count smallint, start_hour smallint, end_hour smallint, timezone text, token text, sent_today smallint, sent_date date, updated_at timestamptz)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT ns.user_id, ns.count, ns.start_hour, ns.end_hour, ns.timezone, pt.token, ns.sent_today, ns.sent_date, ns.updated_at
  FROM notification_settings ns
  INNER JOIN push_tokens pt ON pt.user_id = ns.user_id
  WHERE ns.enabled = true;
$$;

REVOKE ALL ON FUNCTION public.get_enabled_users_with_tokens() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_enabled_users_with_tokens() TO service_role;