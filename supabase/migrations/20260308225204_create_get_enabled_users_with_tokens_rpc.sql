CREATE OR REPLACE FUNCTION public.get_enabled_users_with_tokens()
RETURNS TABLE (
  user_id uuid,
  count smallint,
  start_hour smallint,
  end_hour smallint,
  timezone text,
  token text
)
LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$
  SELECT ns.user_id, ns.count, ns.start_hour, ns.end_hour, ns.timezone, pt.token
  FROM notification_settings ns
  INNER JOIN push_tokens pt ON pt.user_id = ns.user_id
  WHERE ns.enabled = true;
$$;
