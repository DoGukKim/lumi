-- send-notifications 대상 조회를 사용자당 1행 + keyset 페이지네이션으로 교체.
-- PostgREST max_rows(1000)가 기존 두 조회를 조용히 잘라냄:
--   notification_log 조회가 잘리면 발송 완료 세그먼트가 미발송으로 보여 중복 발송,
--   get_enabled_users_with_tokens가 잘리면 일부 사용자가 영구 누락.
-- 기존 get_enabled_users_with_tokens는 새 edge function 배포 전까지 사용되므로 여기서 삭제하지 않음.
CREATE FUNCTION public.get_notification_targets(
  p_ledger_since date,
  p_after uuid DEFAULT NULL,
  p_limit integer DEFAULT 500
)
RETURNS TABLE(
  user_id uuid,
  count smallint,
  start_hour smallint,
  end_hour smallint,
  timezone text,
  updated_at timestamptz,
  tokens text[],
  logged_segments text[]
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT ns.user_id, ns.count, ns.start_hour, ns.end_hour, ns.timezone, ns.updated_at,
         t.tokens, l.logged_segments
  FROM notification_settings ns
  CROSS JOIN LATERAL (
    SELECT array_agg(pt.token) AS tokens
    FROM push_tokens pt
    WHERE pt.user_id = ns.user_id
  ) t
  CROSS JOIN LATERAL (
    SELECT coalesce(
      array_agg(to_char(nl.sent_date, 'YYYY-MM-DD') || '|' || nl.segment_index),
      '{}'
    ) AS logged_segments
    FROM notification_log nl
    WHERE nl.user_id = ns.user_id AND nl.sent_date >= p_ledger_since
  ) l
  WHERE ns.enabled
    AND t.tokens IS NOT NULL
    AND (p_after IS NULL OR ns.user_id > p_after)
  ORDER BY ns.user_id
  LIMIT p_limit;
$$;

-- default privileges가 anon/authenticated에 EXECUTE를 부여하므로 명시적으로 회수 (푸시 토큰 노출 방지)
REVOKE ALL ON FUNCTION public.get_notification_targets(date, uuid, integer) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_notification_targets(date, uuid, integer) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_notification_targets(date, uuid, integer) TO service_role;
