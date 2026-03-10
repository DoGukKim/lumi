-- Fix RPC function permissions
-- Supabase의 postgres default privileges가 모든 새 함수에 anon, authenticated, service_role에
-- 자동 EXECUTE를 부여하므로, 개별 역할에서 명시적으로 REVOKE 필요

-- 1. get_random_verse_for_notification() → service_role only
REVOKE ALL ON FUNCTION public.get_random_verse_for_notification()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_random_verse_for_notification()
  TO service_role;

-- 2. get_enabled_users_with_tokens() → service_role only (CRITICAL: 모든 push token 노출 방지)
REVOKE ALL ON FUNCTION public.get_enabled_users_with_tokens()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_enabled_users_with_tokens()
  TO service_role;

-- 3. upsert_notification_settings() → authenticated only
REVOKE ALL ON FUNCTION public.upsert_notification_settings(
  boolean, smallint, smallint, smallint, text, text, text
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.upsert_notification_settings(
  boolean, smallint, smallint, smallint, text, text, text
) TO authenticated;
