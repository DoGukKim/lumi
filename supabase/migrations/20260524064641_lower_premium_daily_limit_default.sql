-- Lower check_chat_access default for p_premium_daily_limit from 50 to 30.
-- Edge Function (supabase/functions/ask-question/index.ts) passes PREMIUM_DAILY_LIMIT = 30
-- explicitly; this keeps the DB default in sync so the function does not silently
-- fall back to 50 if the explicit argument is ever omitted.
--
-- Function body cloned verbatim from the current remote definition
-- (post 20260327130000_remove_user_subscriptions); only the daily-limit default changes.

CREATE OR REPLACE FUNCTION public.check_chat_access(
  p_is_premium boolean DEFAULT false,
  p_ip_address inet DEFAULT NULL::inet,
  p_fingerprint text DEFAULT NULL::text,
  p_free_limit integer DEFAULT 10,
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
        'allowed', false, 'reason', 'DAILY_LIMIT_EXCEEDED',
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
        'allowed', false, 'reason', 'QUOTA_EXHAUSTED',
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
