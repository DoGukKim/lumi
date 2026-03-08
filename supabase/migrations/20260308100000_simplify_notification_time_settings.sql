-- 1a. Reset minute values and drop minute columns
UPDATE public.notification_settings SET start_minute = 0, end_minute = 0
WHERE start_minute != 0 OR end_minute != 0;

ALTER TABLE public.notification_settings DROP COLUMN start_minute;
ALTER TABLE public.notification_settings DROP COLUMN end_minute;

-- 1b. Drop old RPC and recreate without minute parameters
DROP FUNCTION IF EXISTS public.upsert_notification_settings(boolean, smallint, smallint, smallint, smallint, smallint, text, text, text);

CREATE OR REPLACE FUNCTION public.upsert_notification_settings(
  p_enabled boolean,
  p_count smallint,
  p_start_hour smallint,
  p_end_hour smallint,
  p_timezone text,
  p_push_token text DEFAULT NULL,
  p_platform text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Upsert notification settings
  INSERT INTO public.notification_settings (
    user_id, enabled, count,
    start_hour, end_hour,
    timezone, updated_at
  )
  VALUES (
    v_user_id, p_enabled, p_count,
    p_start_hour, p_end_hour,
    p_timezone, now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    enabled = EXCLUDED.enabled,
    count = EXCLUDED.count,
    start_hour = EXCLUDED.start_hour,
    end_hour = EXCLUDED.end_hour,
    timezone = EXCLUDED.timezone,
    updated_at = now();

  -- Upsert push token if provided
  IF p_push_token IS NOT NULL AND p_platform IS NOT NULL THEN
    INSERT INTO public.push_tokens (user_id, token, platform, updated_at)
    VALUES (v_user_id, p_push_token, p_platform, now())
    ON CONFLICT (user_id, token) DO UPDATE SET
      platform = EXCLUDED.platform,
      updated_at = now();
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_notification_settings FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.upsert_notification_settings TO authenticated;

-- 1c. Change cron interval from */15 to */10
SELECT cron.unschedule('send-push-notifications');

SELECT cron.schedule(
  'send-push-notifications',
  '*/10 * * * *',
  $$
  SELECT net.http_post(
    url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url' LIMIT 1)
           || '/functions/v1/send-notifications',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key' LIMIT 1)
    ),
    body := '{}'::jsonb
  );
  $$
);
