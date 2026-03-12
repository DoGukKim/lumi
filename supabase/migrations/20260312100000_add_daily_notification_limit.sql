-- Add daily notification send counter columns
ALTER TABLE public.notification_settings
  ADD COLUMN sent_today smallint NOT NULL DEFAULT 0,
  ADD COLUMN sent_date date;

-- Drop and recreate get_enabled_users_with_tokens with new return columns
DROP FUNCTION IF EXISTS public.get_enabled_users_with_tokens();

CREATE FUNCTION public.get_enabled_users_with_tokens()
RETURNS TABLE(user_id uuid, count smallint, start_hour smallint, end_hour smallint, timezone text, token text, sent_today smallint, sent_date date)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT ns.user_id, ns.count, ns.start_hour, ns.end_hour, ns.timezone, pt.token, ns.sent_today, ns.sent_date
  FROM notification_settings ns
  INNER JOIN push_tokens pt ON pt.user_id = ns.user_id
  WHERE ns.enabled = true;
$$;

REVOKE ALL ON FUNCTION public.get_enabled_users_with_tokens() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_enabled_users_with_tokens() TO service_role;

-- Create increment_notification_sent RPC (batch counter update)
CREATE OR REPLACE FUNCTION public.increment_notification_sent(
  p_user_ids uuid[], p_date date
) RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  UPDATE notification_settings
  SET sent_today = CASE WHEN sent_date = p_date THEN sent_today + 1 ELSE 1 END,
      sent_date = p_date
  WHERE user_id = ANY(p_user_ids);
$$;

REVOKE ALL ON FUNCTION public.increment_notification_sent(uuid[], date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_notification_sent(uuid[], date) TO service_role;

-- Protect sent_today / sent_date from client-side manipulation
CREATE FUNCTION public.protect_notification_counters()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF current_setting('role') = 'authenticated' THEN
    NEW.sent_today := OLD.sent_today;
    NEW.sent_date := OLD.sent_date;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_notification_counters
  BEFORE UPDATE ON public.notification_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_notification_counters();
