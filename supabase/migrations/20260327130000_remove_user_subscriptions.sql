-- Step 1: Replace check_chat_access — remove p_user_id, add p_is_premium
DROP FUNCTION IF EXISTS public.check_chat_access;

CREATE FUNCTION public.check_chat_access(
  p_is_premium boolean DEFAULT false,
  p_ip_address inet DEFAULT NULL,
  p_fingerprint text DEFAULT NULL,
  p_free_limit integer DEFAULT 10,
  p_skip_quota boolean DEFAULT false,
  p_premium_daily_limit integer DEFAULT 50,
  p_daily_window_seconds integer DEFAULT 86400,
  p_premium_minute_limit integer DEFAULT 10,
  p_minute_window_seconds integer DEFAULT 60
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_usage           int     := 0;
  v_minute_allowed  boolean;
  v_daily_allowed   boolean;
BEGIN
  -- Premium: per-minute rate limit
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

  -- Premium: daily rate limit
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

  -- Free: check lifetime quota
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

  -- Free: increment usage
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
$$;

-- Step 2: Replace get_chat_quota — remove p_user_id, remove premium lookup
DROP FUNCTION IF EXISTS public.get_chat_quota;

CREATE FUNCTION public.get_chat_quota(
  p_fingerprint text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_usage      int := 0;
  v_base_limit int := 10;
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
$$;

-- Step 3: Drop user_subscriptions table (RLS policies and FK auto-dropped)
DROP TABLE IF EXISTS public.user_subscriptions;

-- Rollback SQL (for reference):
-- CREATE TABLE public.user_subscriptions (
--   user_id uuid PRIMARY KEY REFERENCES auth.users(id),
--   is_premium boolean NOT NULL DEFAULT false,
--   product_id text,
--   expires_at timestamptz,
--   revenuecat_app_user_id text,
--   updated_at timestamptz NOT NULL DEFAULT now()
-- );
-- ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Users can read own subscription" ON public.user_subscriptions
--   FOR SELECT TO authenticated USING (user_id = auth.uid());
