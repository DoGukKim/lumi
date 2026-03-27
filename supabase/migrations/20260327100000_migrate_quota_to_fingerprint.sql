-- Migrate free chat quota tracking from user_id to fingerprint
-- Eliminates the need for account recovery on app reinstall
-- Removes unused chat_quota_rewards and device_fingerprints tables

----------------------------------------------------------------------
-- 1. Recreate free_chat_usage with fingerprint as PK
----------------------------------------------------------------------

CREATE TABLE free_chat_usage_new (
  fingerprint text PRIMARY KEY,
  lifetime_usage integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Migrate existing data (join with device_fingerprints, sum by fingerprint)
INSERT INTO free_chat_usage_new (fingerprint, lifetime_usage, created_at, updated_at)
SELECT df.fingerprint, SUM(fcu.lifetime_usage), MIN(fcu.created_at), now()
FROM free_chat_usage fcu
JOIN device_fingerprints df ON df.user_id = fcu.user_id
GROUP BY df.fingerprint;

DROP TABLE free_chat_usage;
ALTER TABLE free_chat_usage_new RENAME TO free_chat_usage;

-- RLS enabled, no direct access policies (all access through SECURITY DEFINER RPCs)
ALTER TABLE free_chat_usage ENABLE ROW LEVEL SECURITY;

----------------------------------------------------------------------
-- 2. Drop unused tables
----------------------------------------------------------------------

DROP TABLE chat_quota_rewards;
DROP TABLE device_fingerprints;

----------------------------------------------------------------------
-- 3. Drop unused functions
----------------------------------------------------------------------

DROP FUNCTION IF EXISTS public.recover_account_by_fingerprint(text, text);
DROP FUNCTION IF EXISTS public.grant_chat_quota_reward(uuid, integer, text, timestamptz);

-- Drop old get_chat_quota (signature changes from (uuid) to (uuid, text))
DROP FUNCTION IF EXISTS public.get_chat_quota(uuid);

----------------------------------------------------------------------
-- 4. Replace check_chat_access (same signature, simplified logic)
----------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.check_chat_access(
  p_user_id uuid,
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
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_premium      boolean := false;
  v_usage           int     := 0;
  v_minute_allowed  boolean;
  v_daily_allowed   boolean;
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

  -- 4. Free users: lifetime quota by fingerprint
  IF NOT v_is_premium AND NOT p_skip_quota THEN
    INSERT INTO free_chat_usage (fingerprint, lifetime_usage)
    VALUES (p_fingerprint, 0)
    ON CONFLICT (fingerprint) DO NOTHING;

    SELECT fcu.lifetime_usage INTO v_usage
    FROM free_chat_usage fcu
    WHERE fcu.fingerprint = p_fingerprint;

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

  -- 5. Increment free usage
  IF NOT v_is_premium AND NOT p_skip_quota THEN
    UPDATE free_chat_usage
    SET lifetime_usage = lifetime_usage + 1,
        updated_at = now()
    WHERE fingerprint = p_fingerprint;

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

----------------------------------------------------------------------
-- 5. Create new get_chat_quota (with fingerprint parameter)
----------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_chat_quota(p_user_id uuid, p_fingerprint text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_premium      boolean := false;
  v_usage           int     := 0;
  v_base_limit      int     := 10;
BEGIN
  IF p_user_id != auth.uid() THEN
    RETURN jsonb_build_object('error', 'UNAUTHORIZED');
  END IF;

  SELECT us.is_premium INTO v_is_premium
  FROM user_subscriptions us
  WHERE us.user_id = p_user_id;

  v_is_premium := COALESCE(v_is_premium, false);

  IF v_is_premium THEN
    RETURN jsonb_build_object('remaining', -1, 'limit', -1, 'is_premium', true);
  END IF;

  SELECT COALESCE(fcu.lifetime_usage, 0) INTO v_usage
  FROM free_chat_usage fcu
  WHERE fcu.fingerprint = p_fingerprint;

  v_usage := COALESCE(v_usage, 0);

  RETURN jsonb_build_object(
    'remaining', GREATEST(0, v_base_limit - v_usage),
    'limit', v_base_limit,
    'is_premium', false
  );
END;
$$;

-- Grants for new get_chat_quota
REVOKE ALL ON FUNCTION public.get_chat_quota(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_chat_quota(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_chat_quota(uuid, text) TO service_role;
