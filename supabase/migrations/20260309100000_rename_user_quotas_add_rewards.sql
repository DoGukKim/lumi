-- Rename user_quotas -> free_chat_usage (role clarification)
-- Add chat_quota_rewards table for bonus quota tracking
-- Update check_chat_access RPC to use new table and apply bonus quota

-- 1. Rename table
ALTER TABLE public.user_quotas RENAME TO free_chat_usage;

-- 2. chat_quota_rewards table
CREATE TABLE public.chat_quota_rewards (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount     int         NOT NULL CHECK (amount > 0),
  reason     text        NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz
);

CREATE INDEX idx_chat_quota_rewards_user_id ON public.chat_quota_rewards (user_id);

ALTER TABLE public.chat_quota_rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own rewards"
  ON public.chat_quota_rewards
  FOR SELECT
  USING (auth.uid() = user_id);

-- 3. grant_chat_quota_reward RPC (service_role only)
CREATE OR REPLACE FUNCTION public.grant_chat_quota_reward(
  p_user_id    uuid,
  p_amount     int,
  p_reason     text,
  p_expires_at timestamptz DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.chat_quota_rewards (user_id, amount, reason, expires_at)
  VALUES (p_user_id, p_amount, p_reason, p_expires_at);
END;
$$;

REVOKE ALL ON FUNCTION public.grant_chat_quota_reward(uuid, int, text, timestamptz)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grant_chat_quota_reward(uuid, int, text, timestamptz)
  TO service_role;

-- 4. check_chat_access: rename user_quotas -> free_chat_usage, add effective_limit with bonus
DROP FUNCTION IF EXISTS public.check_chat_access(uuid, inet, text, int, boolean, int, int, int, int);

CREATE OR REPLACE FUNCTION public.check_chat_access(
  p_user_id              uuid,
  p_ip_address           inet    DEFAULT NULL,
  p_fingerprint          text    DEFAULT NULL,
  p_free_limit           int     DEFAULT 10,
  p_skip_quota           boolean DEFAULT false,
  p_premium_daily_limit  int     DEFAULT 50,
  p_daily_window_seconds int     DEFAULT 86400,
  p_premium_minute_limit int     DEFAULT 10,
  p_minute_window_seconds int    DEFAULT 60
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_is_premium      boolean := false;
  v_usage           int     := 0;
  v_effective_limit int     := 0;
  v_minute_allowed  boolean;
  v_daily_allowed   boolean;
  v_fingerprint_total int   := 0;
BEGIN
  -- 0. Security: Verify caller identity
  IF p_user_id != auth.uid() THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'UNAUTHORIZED');
  END IF;

  -- 1. Check subscription status
  SELECT us.is_premium INTO v_is_premium
  FROM user_subscriptions us
  WHERE us.user_id = p_user_id;

  v_is_premium := COALESCE(v_is_premium, false);

  -- 2. Premium per-minute rate limit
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

  -- 4. Free users: lifetime quota + fingerprint abuse check
  IF NOT v_is_premium AND NOT p_skip_quota THEN
    -- Ensure row exists
    INSERT INTO free_chat_usage (user_id, lifetime_usage)
    VALUES (p_user_id, 0)
    ON CONFLICT (user_id) DO NOTHING;

    SELECT fcu.lifetime_usage INTO v_usage
    FROM free_chat_usage fcu
    WHERE fcu.user_id = p_user_id;

    -- Effective limit = base limit + non-expired rewards
    SELECT p_free_limit + COALESCE(SUM(cqr.amount), 0) INTO v_effective_limit
    FROM chat_quota_rewards cqr
    WHERE cqr.user_id = p_user_id
      AND (cqr.expires_at IS NULL OR cqr.expires_at > now());

    -- Fingerprint abuse check (uses base p_free_limit — conservative)
    IF p_fingerprint IS NOT NULL AND length(p_fingerprint) > 0 THEN
      INSERT INTO device_fingerprints (user_id, fingerprint)
      VALUES (p_user_id, p_fingerprint)
      ON CONFLICT (user_id, fingerprint) DO NOTHING;

      SELECT COALESCE(SUM(fcu.lifetime_usage), 0) INTO v_fingerprint_total
      FROM device_fingerprints df
      JOIN free_chat_usage fcu ON df.user_id = fcu.user_id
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

    -- Individual quota check (effective_limit)
    IF v_usage >= v_effective_limit THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'QUOTA_EXHAUSTED',
        'is_premium', false,
        'usage', v_usage,
        'limit', v_effective_limit
      );
    END IF;
  END IF;

  -- 5. Increment free usage
  IF NOT v_is_premium AND NOT p_skip_quota THEN
    UPDATE free_chat_usage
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
    'limit', CASE WHEN v_is_premium THEN NULL ELSE v_effective_limit END
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_chat_access(uuid, inet, text, int, boolean, int, int, int, int)
  FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_chat_access(uuid, inet, text, int, boolean, int, int, int, int)
  TO authenticated;
