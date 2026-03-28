-- Secure free_chat_usage table: block direct access, use SECURITY DEFINER for RPC functions
-- Follows the same pattern as check_rate_limit + rate_limits

-- 1. Add RLS policy to block all direct client access
CREATE POLICY "No direct access"
  ON public.free_chat_usage
  FOR ALL
  TO public
  USING (false);

-- 2. Make RPC functions SECURITY DEFINER so they bypass RLS
ALTER FUNCTION public.check_chat_access(
  p_is_premium boolean,
  p_ip_address inet,
  p_fingerprint text,
  p_free_limit integer,
  p_skip_quota boolean,
  p_premium_daily_limit integer,
  p_daily_window_seconds integer,
  p_premium_minute_limit integer,
  p_minute_window_seconds integer
) SECURITY DEFINER;

ALTER FUNCTION public.get_chat_quota(
  p_fingerprint text
) SECURITY DEFINER;

-- Rollback:
-- DROP POLICY "No direct access" ON public.free_chat_usage;
-- ALTER FUNCTION public.check_chat_access(...) SECURITY INVOKER;
-- ALTER FUNCTION public.get_chat_quota(p_fingerprint text) SECURITY INVOKER;
