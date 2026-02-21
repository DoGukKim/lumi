-- check_chat_access: Unified access control for AI chat
-- Combines subscription check, lifetime quota, fingerprint abuse detection, and rate limiting
-- Returns JSONB: { allowed, reason, is_premium, usage, limit }

CREATE OR REPLACE FUNCTION public.check_chat_access(
  p_user_id uuid,
  p_ip_address inet DEFAULT NULL,
  p_fingerprint text DEFAULT NULL,
  p_free_limit int DEFAULT 10,
  p_premium_rate_limit int DEFAULT 50,
  p_free_rate_limit int DEFAULT 10,
  p_rate_window_seconds int DEFAULT 3600
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_is_premium boolean := false;
  v_usage int := 0;
  v_rate_allowed boolean;
  v_abuse_user_id uuid;
BEGIN
  -- 1. Check subscription status
  SELECT us.is_premium INTO v_is_premium
  FROM user_subscriptions us
  WHERE us.user_id = p_user_id;

  -- Default to non-premium if no row found
  v_is_premium := COALESCE(v_is_premium, false);

  -- 2. For non-premium users: check lifetime quota
  IF NOT v_is_premium THEN
    -- Ensure quota row exists
    INSERT INTO user_quotas (user_id, lifetime_usage)
    VALUES (p_user_id, 0)
    ON CONFLICT (user_id) DO NOTHING;

    SELECT uq.lifetime_usage INTO v_usage
    FROM user_quotas uq
    WHERE uq.user_id = p_user_id;

    -- 3. Fingerprint abuse check: same device, different user, quota exhausted
    IF p_fingerprint IS NOT NULL AND length(p_fingerprint) > 0 THEN
      SELECT df.user_id INTO v_abuse_user_id
      FROM device_fingerprints df
      JOIN user_quotas aq ON df.user_id = aq.user_id
      WHERE df.fingerprint = p_fingerprint
        AND df.user_id != p_user_id
        AND aq.lifetime_usage >= p_free_limit
      LIMIT 1;

      IF v_abuse_user_id IS NOT NULL THEN
        RETURN jsonb_build_object(
          'allowed', false,
          'reason', 'QUOTA_EXHAUSTED',
          'is_premium', false,
          'usage', p_free_limit,
          'limit', p_free_limit
        );
      END IF;
    END IF;

    -- Check if quota exceeded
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

  -- 4. Rate limiting (reuse existing check_rate_limit)
  SELECT public.check_rate_limit(
    p_user_id,
    'ask-question',
    CASE WHEN v_is_premium THEN p_premium_rate_limit ELSE p_free_rate_limit END,
    p_rate_window_seconds,
    p_ip_address
  ) INTO v_rate_allowed;

  IF NOT v_rate_allowed THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'RATE_LIMITED',
      'is_premium', v_is_premium,
      'usage', v_usage,
      'limit', CASE WHEN v_is_premium THEN NULL ELSE p_free_limit END
    );
  END IF;

  -- 5. Increment lifetime usage for free users
  IF NOT v_is_premium THEN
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

-- Security: only authenticated users can call this function
REVOKE EXECUTE ON FUNCTION public.check_chat_access(uuid, inet, text, int, int, int, int) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_chat_access(uuid, inet, text, int, int, int, int) TO authenticated;
