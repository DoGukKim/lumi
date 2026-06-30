-- Restrict backend-only notification RPCs to service_role.
-- get_enabled_users_with_tokens() / increment_notification_sent() are SECURITY DEFINER
-- functions called only by the send-notifications edge function via the service_role key.
-- They were also EXECUTE-able by anon/authenticated, exposing push tokens and allowing
-- counter tampering. service_role/postgres retain EXECUTE, so the edge function is unaffected.
-- Advisor: lint 0028 / 0029 (anon|authenticated_security_definer_function_executable)

REVOKE EXECUTE ON FUNCTION public.get_enabled_users_with_tokens() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.increment_notification_sent(uuid[], date) FROM anon, authenticated;

-- Rollback:
-- GRANT EXECUTE ON FUNCTION public.get_enabled_users_with_tokens() TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION public.increment_notification_sent(uuid[], date) TO anon, authenticated;
