-- 무료 채팅 쿼터 키를 기기 핑거프린트(벤더 ID + 기기 속성 해시)에서 앱 범위 기기 ID로 교체
-- (iOS: Keychain 랜덤 UUID, Android: ANDROID_ID 해시). 값의 의미가 바뀌므로 컬럼·파라미터 이름도 변경한다.
-- 파라미터 이름은 CREATE OR REPLACE로 바꿀 수 없어 DROP 후 CREATE (본문은 20260612001010과 동일).

ALTER TABLE public.free_chat_usage RENAME COLUMN fingerprint TO device_id;

DROP FUNCTION IF EXISTS public.get_chat_quota(text);

CREATE FUNCTION public.get_chat_quota(p_device_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_usage      int := 0;
  v_base_limit int := public.chat_free_quota_limit();
BEGIN
  SELECT COALESCE(fcu.lifetime_usage, 0) INTO v_usage
  FROM public.free_chat_usage fcu
  WHERE fcu.device_id = p_device_id;

  v_usage := COALESCE(v_usage, 0);

  RETURN jsonb_build_object(
    'remaining', GREATEST(0, v_base_limit - v_usage),
    'limit', v_base_limit,
    'is_premium', false
  );
END;
$function$;

DROP FUNCTION IF EXISTS public.check_chat_access(boolean, inet, text, integer, boolean, integer, integer, integer, integer);

CREATE FUNCTION public.check_chat_access(
  p_is_premium boolean DEFAULT false,
  p_ip_address inet DEFAULT NULL::inet,
  p_device_id text DEFAULT NULL::text,
  p_free_limit integer DEFAULT public.chat_free_quota_limit(),
  p_skip_quota boolean DEFAULT false,
  p_premium_daily_limit integer DEFAULT 30,
  p_daily_window_seconds integer DEFAULT 86400,
  p_premium_minute_limit integer DEFAULT 10,
  p_minute_window_seconds integer DEFAULT 60
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_usage           int     := 0;
  v_minute_allowed  boolean;
  v_daily_allowed   boolean;
BEGIN
  IF p_is_premium AND NOT p_skip_quota THEN
    SELECT public.check_rate_limit(
      auth.uid(), 'ask-question-minute',
      p_premium_minute_limit, p_minute_window_seconds, p_ip_address
    ) INTO v_minute_allowed;

    IF NOT v_minute_allowed THEN
      RETURN jsonb_build_object(
        'allowed', false, 'reason', 'RATE_LIMITED',
        'is_premium', true, 'usage', NULL, 'limit', p_premium_minute_limit
      );
    END IF;
  END IF;

  IF p_is_premium AND NOT p_skip_quota THEN
    SELECT public.check_rate_limit(
      auth.uid(), 'ask-question-daily',
      p_premium_daily_limit, p_daily_window_seconds, p_ip_address
    ) INTO v_daily_allowed;

    IF NOT v_daily_allowed THEN
      RETURN jsonb_build_object(
        'allowed', false, 'reason', 'PREMIUM_DAILY_LIMIT',
        'is_premium', true, 'usage', NULL, 'limit', p_premium_daily_limit
      );
    END IF;
  END IF;

  IF NOT p_is_premium AND NOT p_skip_quota THEN
    INSERT INTO public.free_chat_usage (device_id, lifetime_usage)
    VALUES (p_device_id, 0)
    ON CONFLICT (device_id) DO NOTHING;

    SELECT fcu.lifetime_usage INTO v_usage
    FROM public.free_chat_usage fcu
    WHERE fcu.device_id = p_device_id;

    IF v_usage >= p_free_limit THEN
      RETURN jsonb_build_object(
        'allowed', false, 'reason', 'FREE_QUOTA_EXHAUSTED',
        'is_premium', false, 'usage', v_usage, 'limit', p_free_limit
      );
    END IF;
  END IF;

  IF NOT p_is_premium AND NOT p_skip_quota THEN
    UPDATE public.free_chat_usage
    SET lifetime_usage = lifetime_usage + 1, updated_at = now()
    WHERE device_id = p_device_id;

    v_usage := v_usage + 1;
  END IF;

  RETURN jsonb_build_object(
    'allowed', true, 'reason', NULL,
    'is_premium', p_is_premium, 'usage', v_usage,
    'limit', CASE WHEN p_is_premium THEN NULL ELSE p_free_limit END
  );
END;
$function$;

-- DROP 후 CREATE는 Supabase default privileges로 anon/authenticated EXECUTE를 재부여한다
-- (REVOKE ALL FROM PUBLIC만으로는 role별 grant가 남음). 두 함수는 로그인(익명 포함) 사용자만
-- 호출하므로 anon은 회수하고 authenticated·service_role만 허용한다.
-- get_chat_quota: 앱이 호출 / check_chat_access: Edge Function이 사용자 JWT로 호출(auth.uid() 사용)
REVOKE ALL ON FUNCTION public.get_chat_quota(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_chat_quota(text) FROM anon;
GRANT EXECUTE ON FUNCTION public.get_chat_quota(text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.check_chat_access(boolean, inet, text, integer, boolean, integer, integer, integer, integer) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.check_chat_access(boolean, inet, text, integer, boolean, integer, integer, integer, integer) FROM anon;
GRANT EXECUTE ON FUNCTION public.check_chat_access(boolean, inet, text, integer, boolean, integer, integer, integer, integer) TO authenticated, service_role;
