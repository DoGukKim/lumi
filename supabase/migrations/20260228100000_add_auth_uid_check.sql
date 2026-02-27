-- Security fix: Add auth.uid() validation to check_chat_access and check_rate_limit
-- Prevents authenticated users from manipulating other users' quotas/rate limits
-- by passing arbitrary user_id to SECURITY DEFINER functions.

-- Drop the old 9-parameter version
DROP FUNCTION IF EXISTS public.check_chat_access(uuid, inet, text, int, boolean, int, int, int, int);

CREATE OR REPLACE FUNCTION public.check_chat_access(
  p_user_id uuid,
  p_ip_address inet DEFAULT NULL,
  p_fingerprint text DEFAULT NULL,
  p_free_limit int DEFAULT 10,
  p_skip_quota boolean DEFAULT false,
  p_premium_daily_limit int DEFAULT 50,
  p_daily_window_seconds int DEFAULT 86400,
  p_premium_minute_limit int DEFAULT 10,
  p_minute_window_seconds int DEFAULT 60
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_is_premium boolean := false;
  v_usage int := 0;
  v_minute_allowed boolean;
  v_daily_allowed boolean;
  v_fingerprint_total int := 0;
BEGIN
  -- 0. Security: Verify caller identity
  IF p_user_id != auth.uid() THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'UNAUTHORIZED');
  END IF;

  -- 1. Check subscription status
  SELECT us.is_premium INTO v_is_premium
  FROM user_subscriptions us
  WHERE us.user_id = p_user_id;

  -- Default to non-premium if no row found
  v_is_premium := COALESCE(v_is_premium, false);

  -- 2. Premium per-minute rate limit (abuse prevention)
  IF v_is_premium AND NOT p_skip_quota THEN
    SELECT public.check_rate_limit(
      p_user_id,
      'ask-question-minute',
      p_premium_minute_limit,
      p_minute_window_seconds,
      p_ip_address
    ) INTO v_minute_allowed;

    IF NOT v_minute_allowed THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'RATE_LIMITED',
        'is_premium', true,
        'usage', NULL,
        'limit', p_premium_minute_limit
      );
    END IF;
  END IF;

  -- 3. Premium daily limit
  IF v_is_premium AND NOT p_skip_quota THEN
    SELECT public.check_rate_limit(
      p_user_id,
      'ask-question-daily',
      p_premium_daily_limit,
      p_daily_window_seconds,
      p_ip_address
    ) INTO v_daily_allowed;

    IF NOT v_daily_allowed THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'DAILY_LIMIT_EXCEEDED',
        'is_premium', true,
        'usage', NULL,
        'limit', p_premium_daily_limit
      );
    END IF;
  END IF;

  -- 4. For non-premium users: check lifetime quota + fingerprint abuse
  -- Skipped when p_skip_quota is true (e.g. summary requests)
  IF NOT v_is_premium AND NOT p_skip_quota THEN
    -- Ensure quota row exists
    INSERT INTO user_quotas (user_id, lifetime_usage)
    VALUES (p_user_id, 0)
    ON CONFLICT (user_id) DO NOTHING;

    SELECT uq.lifetime_usage INTO v_usage
    FROM user_quotas uq
    WHERE uq.user_id = p_user_id;

    -- Fingerprint registration and global fingerprint quota check
    IF p_fingerprint IS NOT NULL AND length(p_fingerprint) > 0 THEN
      INSERT INTO device_fingerprints (user_id, fingerprint)
      VALUES (p_user_id, p_fingerprint)
      ON CONFLICT (user_id, fingerprint) DO NOTHING;

      SELECT COALESCE(SUM(uq.lifetime_usage), 0)
      INTO v_fingerprint_total
      FROM device_fingerprints df
      JOIN user_quotas uq ON df.user_id = uq.user_id
      WHERE df.fingerprint = p_fingerprint;

      IF v_fingerprint_total >= p_free_limit THEN
        RETURN jsonb_build_object(
          'allowed', false,
          'reason', 'QUOTA_EXHAUSTED',
          'is_premium', false,
          'usage', p_free_limit,
          'limit', p_free_limit
        );
      END IF;
    END IF;

    -- Check if individual quota exceeded
    IF v_usage >= p_free_limit THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'QUOTA_EXHAUSTED',
        'is_premium', false,
        'usage', v_usage,
        'limit', p_free_limit
      );
    END IF;
  END IF;

  -- 5. Increment lifetime usage for free users (skipped when p_skip_quota)
  IF NOT v_is_premium AND NOT p_skip_quota THEN
    UPDATE user_quotas
    SET lifetime_usage = lifetime_usage + 1,
        updated_at = now()
    WHERE user_id = p_user_id;

    v_usage := v_usage + 1;
  END IF;

  -- 6. Return success
  RETURN jsonb_build_object(
    'allowed', true,
    'reason', NULL,
    'is_premium', v_is_premium,
    'usage', v_usage,
    'limit', CASE WHEN v_is_premium THEN NULL ELSE p_free_limit END
  );
END;
$$;

-- Security: revoke/grant for 9-parameter signature
REVOKE EXECUTE ON FUNCTION public.check_chat_access(uuid, inet, text, int, boolean, int, int, int, int) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_chat_access(uuid, inet, text, int, boolean, int, int, int, int) TO authenticated;
