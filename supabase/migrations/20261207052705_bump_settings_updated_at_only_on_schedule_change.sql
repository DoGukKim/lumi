-- notification_settings.updated_at을 "스케줄이 마지막으로 바뀐 시각"으로 한정.
-- send-notifications는 updated_at 이전에 예약된 세그먼트를 건너뛰는데, 앱이 콜드 스타트마다
-- 토큰 등록을 위해 이 함수를 호출해 updated_at이 매번 갱신됨 → 예약 시각과 다음 tick 사이에
-- 앱을 켜면 해당 알림이 기록 없이 사라짐.
-- 갱신 조건: 스케줄 필드 변경, 또는 토큰이 없던 사용자의 첫 토큰 등록
-- (토큰이 없던 동안의 세그먼트가 메이크업 발송·expired로 처리되는 것을 방지).
CREATE OR REPLACE FUNCTION public.upsert_notification_settings(
  p_enabled boolean,
  p_count integer,
  p_start_hour integer,
  p_end_hour integer,
  p_timezone text,
  p_push_token text DEFAULT NULL,
  p_platform text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_gains_first_token boolean;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  v_gains_first_token := p_push_token IS NOT NULL AND p_platform IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM public.push_tokens pt WHERE pt.user_id = v_user_id);

  INSERT INTO public.notification_settings AS ns (
    user_id, enabled, count,
    start_hour, end_hour,
    timezone, updated_at
  )
  VALUES (
    v_user_id, p_enabled, p_count,
    p_start_hour, p_end_hour,
    p_timezone, now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    enabled = EXCLUDED.enabled,
    count = EXCLUDED.count,
    start_hour = EXCLUDED.start_hour,
    end_hour = EXCLUDED.end_hour,
    timezone = EXCLUDED.timezone,
    updated_at = CASE
      WHEN v_gains_first_token
        OR (ns.enabled, ns.count, ns.start_hour, ns.end_hour, ns.timezone)
          IS DISTINCT FROM
          (EXCLUDED.enabled, EXCLUDED.count, EXCLUDED.start_hour, EXCLUDED.end_hour, EXCLUDED.timezone)
      THEN now()
      ELSE ns.updated_at
    END;

  IF p_push_token IS NOT NULL AND p_platform IS NOT NULL THEN
    DELETE FROM public.push_tokens
    WHERE token = p_push_token AND user_id != v_user_id;

    INSERT INTO public.push_tokens (user_id, token, platform, updated_at)
    VALUES (v_user_id, p_push_token, p_platform, now())
    ON CONFLICT (user_id, token) DO UPDATE SET
      platform = EXCLUDED.platform,
      updated_at = now();
  END IF;
END;
$$;
