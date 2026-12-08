-- 알림 설정이 바뀌면 같은 트랜잭션에서 스케줄을 재배치 (20261207052705의 updated_at 판정 방식을 대체).
-- 시그니처가 같아 이미 설치된 앱도 그대로 동작함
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
  v_schedule_changed boolean;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- 값이 같으면 UPDATE를 건너뜀 — 앱은 콜드 스타트마다 이 함수를 호출하므로 그때마다 스케줄이 바뀌면 안 됨
  INSERT INTO public.notification_settings AS ns (
    user_id, enabled, count,
    start_hour, end_hour,
    timezone, updated_at
  )
  VALUES (
    v_user_id, p_enabled, p_count,
    p_start_hour, p_end_hour,
    CASE WHEN public.is_valid_timezone(p_timezone) THEN p_timezone ELSE 'Asia/Seoul' END, now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    enabled = EXCLUDED.enabled,
    count = EXCLUDED.count,
    start_hour = EXCLUDED.start_hour,
    end_hour = EXCLUDED.end_hour,
    timezone = EXCLUDED.timezone,
    updated_at = now()
  WHERE (ns.enabled, ns.count, ns.start_hour, ns.end_hour, ns.timezone)
    IS DISTINCT FROM
    (EXCLUDED.enabled, EXCLUDED.count, EXCLUDED.start_hour, EXCLUDED.end_hour, EXCLUDED.timezone);

  v_schedule_changed := FOUND;

  IF p_push_token IS NOT NULL AND p_platform IS NOT NULL THEN
    DELETE FROM public.push_tokens
    WHERE token = p_push_token AND user_id != v_user_id;

    INSERT INTO public.push_tokens (user_id, token, platform, updated_at)
    VALUES (v_user_id, p_push_token, p_platform, now())
    ON CONFLICT (user_id, token) DO UPDATE SET
      platform = EXCLUDED.platform,
      updated_at = now();
  END IF;

  -- 바뀌었으면 남은 횟수로 재배치. 아니면 행이 없는 날짜만 채움 (토큰이 만료됐다가 다시 등록된 사용자)
  PERFORM public.plan_user_notifications(v_user_id, v_schedule_changed);
END;
$$;

-- 설정 변경은 위 RPC로만 허용. 테이블에 직접 쓰면 스케줄이 재배치되지 않음 (앱은 RPC만 사용)
DROP POLICY "insert_own" ON public.notification_settings;
DROP POLICY "update_own" ON public.notification_settings;
