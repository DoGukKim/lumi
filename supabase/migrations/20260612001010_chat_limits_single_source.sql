-- 채팅 한도 단일 소스화: 한도 정책은 DB가 소유한다.
-- 무료 한도는 chat_free_quota_limit() 한 곳에서만 정의되고,
-- 프리미엄 한도(일 30회·분당 10회)는 check_chat_access 기본값이 정책이다.
-- Edge Function ask-question은 한도 파라미터를 전달하지 않는다.

CREATE OR REPLACE FUNCTION public.chat_free_quota_limit()
RETURNS integer
LANGUAGE sql
IMMUTABLE
SET search_path TO ''
AS 'SELECT 10';

-- get_chat_quota: 하드코딩된 v_base_limit := 10 을 단일 소스 함수로 교체 (시그니처 불변)
CREATE OR REPLACE FUNCTION public.get_chat_quota(p_fingerprint text)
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
  WHERE fcu.fingerprint = p_fingerprint;

  v_usage := COALESCE(v_usage, 0);

  RETURN jsonb_build_object(
    'remaining', GREATEST(0, v_base_limit - v_usage),
    'limit', v_base_limit,
    'is_premium', false
  );
END;
$function$;

-- check_chat_access: 기본값 = 현행 정책 (free 10 / daily 30 / minute 10). 본문 불변.
-- 기본값 표현식 변경을 위해 DROP 후 재생성 (호출자는 Edge Function의 PostgREST rpc뿐)
DROP FUNCTION IF EXISTS public.check_chat_access(boolean, inet, text, integer, boolean, integer, integer, integer, integer);

CREATE FUNCTION public.check_chat_access(
  p_is_premium boolean DEFAULT false,
  p_ip_address inet DEFAULT NULL::inet,
  p_fingerprint text DEFAULT NULL::text,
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
    INSERT INTO public.free_chat_usage (fingerprint, lifetime_usage)
    VALUES (p_fingerprint, 0)
    ON CONFLICT (fingerprint) DO NOTHING;

    SELECT fcu.lifetime_usage INTO v_usage
    FROM public.free_chat_usage fcu
    WHERE fcu.fingerprint = p_fingerprint;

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
    WHERE fingerprint = p_fingerprint;

    v_usage := v_usage + 1;
  END IF;

  RETURN jsonb_build_object(
    'allowed', true, 'reason', NULL,
    'is_premium', p_is_premium, 'usage', v_usage,
    'limit', CASE WHEN p_is_premium THEN NULL ELSE p_free_limit END
  );
END;
$function$;
