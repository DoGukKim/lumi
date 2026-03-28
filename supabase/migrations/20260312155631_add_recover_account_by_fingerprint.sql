-- Account recovery by device fingerprint
-- Allows reinstalled app to recover previous account data using fingerprint match

CREATE OR REPLACE FUNCTION public.recover_account_by_fingerprint(
  p_fingerprint text,
  p_platform text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_new_user_id uuid;
  v_old_user_id uuid;
  v_match_count integer;
BEGIN
  -- 1. Get current (new) user
  v_new_user_id := auth.uid();
  IF v_new_user_id IS NULL THEN
    RETURN jsonb_build_object('status', 'error');
  END IF;

  -- 2. If current user already has fingerprint entries, skip (not a fresh install)
  IF EXISTS (SELECT 1 FROM device_fingerprints WHERE user_id = v_new_user_id) THEN
    RETURN jsonb_build_object('status', 'already_registered');
  END IF;

  -- 3. Find other users with the same fingerprint
  SELECT count(DISTINCT user_id), min(user_id)
  INTO v_match_count, v_old_user_id
  FROM device_fingerprints
  WHERE fingerprint = p_fingerprint
    AND user_id != v_new_user_id;

  IF v_match_count = 0 THEN
    RETURN jsonb_build_object('status', 'no_match');
  END IF;

  IF v_match_count > 1 THEN
    RETURN jsonb_build_object('status', 'ambiguous');
  END IF;

  -- 4. Exactly 1 match — migrate data from old user to new user

  -- 4a. user_subscriptions → UPSERT (overwrite with old values)
  INSERT INTO user_subscriptions (user_id, is_premium, product_id, expires_at, revenuecat_app_user_id, updated_at)
  SELECT v_new_user_id, is_premium, product_id, expires_at, revenuecat_app_user_id, now()
  FROM user_subscriptions
  WHERE user_id = v_old_user_id
  ON CONFLICT (user_id) DO UPDATE SET
    is_premium = EXCLUDED.is_premium,
    product_id = EXCLUDED.product_id,
    expires_at = EXCLUDED.expires_at,
    revenuecat_app_user_id = EXCLUDED.revenuecat_app_user_id,
    updated_at = now();

  -- 4b. free_chat_usage → UPSERT (sum lifetime_usage)
  INSERT INTO free_chat_usage (user_id, lifetime_usage, updated_at)
  SELECT v_new_user_id, lifetime_usage, now()
  FROM free_chat_usage
  WHERE user_id = v_old_user_id
  ON CONFLICT (user_id) DO UPDATE SET
    lifetime_usage = free_chat_usage.lifetime_usage + EXCLUDED.lifetime_usage,
    updated_at = now();

  -- 4c. notification_settings → UPSERT (overwrite with old settings, reset sent counters)
  INSERT INTO notification_settings (user_id, enabled, count, start_hour, end_hour, timezone, sent_today, sent_date, updated_at)
  SELECT v_new_user_id, enabled, count, start_hour, end_hour, timezone, 0, NULL, now()
  FROM notification_settings
  WHERE user_id = v_old_user_id
  ON CONFLICT (user_id) DO UPDATE SET
    enabled = EXCLUDED.enabled,
    count = EXCLUDED.count,
    start_hour = EXCLUDED.start_hour,
    end_hour = EXCLUDED.end_hour,
    timezone = EXCLUDED.timezone,
    sent_today = 0,
    sent_date = NULL,
    updated_at = now();

  -- 4d. chat_quota_rewards → UPDATE user_id
  UPDATE chat_quota_rewards
  SET user_id = v_new_user_id
  WHERE user_id = v_old_user_id;

  -- 4e. ai_feedback_logs → UPDATE user_id (text column)
  UPDATE ai_feedback_logs
  SET user_id = v_new_user_id::text
  WHERE user_id = v_old_user_id::text;

  -- 5. Cleanup old user data (prevent future duplicate matches)
  DELETE FROM device_fingerprints WHERE user_id = v_old_user_id;
  DELETE FROM push_tokens WHERE user_id = v_old_user_id;
  DELETE FROM user_subscriptions WHERE user_id = v_old_user_id;
  DELETE FROM free_chat_usage WHERE user_id = v_old_user_id;
  DELETE FROM notification_settings WHERE user_id = v_old_user_id;

  RETURN jsonb_build_object('status', 'recovered', 'old_user_id', v_old_user_id);
END;
$$;

-- Rollback: DROP FUNCTION IF EXISTS public.recover_account_by_fingerprint(text, text);

-- Grants: authenticated + service_role only
REVOKE ALL ON FUNCTION public.recover_account_by_fingerprint(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.recover_account_by_fingerprint(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.recover_account_by_fingerprint(text, text) TO service_role;
