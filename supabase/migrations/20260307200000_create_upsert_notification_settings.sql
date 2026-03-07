CREATE OR REPLACE FUNCTION public.upsert_notification_settings(
  p_enabled boolean,
  p_count smallint,
  p_start_hour smallint,
  p_start_minute smallint,
  p_end_hour smallint,
  p_end_minute smallint,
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
    start_hour, start_minute, end_hour, end_minute,
    timezone, updated_at
  )
  VALUES (
    v_user_id, p_enabled, p_count,
    p_start_hour, p_start_minute, p_end_hour, p_end_minute,
    p_timezone, now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    enabled = EXCLUDED.enabled,
    count = EXCLUDED.count,
    start_hour = EXCLUDED.start_hour,
    start_minute = EXCLUDED.start_minute,
    end_hour = EXCLUDED.end_hour,
    end_minute = EXCLUDED.end_minute,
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

-- Only authenticated users can execute
REVOKE ALL ON FUNCTION public.upsert_notification_settings FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.upsert_notification_settings TO authenticated;

-- RPC for Edge Function to fetch a random verse for notification
CREATE OR REPLACE FUNCTION public.get_random_verse_for_notification()
RETURNS TABLE (
  content text,
  book_name text,
  chapter smallint,
  verse smallint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT t.content, bn.name AS book_name, cv.chapter, cv.verse
  FROM categorized_verses cv
  JOIN translations t ON t.book_id = cv.book_id AND t.chapter = cv.chapter AND t.verse = cv.verse
  JOIN book_names bn ON bn.book_id = cv.book_id AND bn.language_id = 1
  ORDER BY random()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_random_verse_for_notification FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_random_verse_for_notification TO service_role;
