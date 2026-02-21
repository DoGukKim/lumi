-- Security Hardening Migration
-- Addresses: SQL injection, search_path hijacking, excessive privileges

-- 1. CRITICAL: Drop count_estimate (SQL injection via raw EXECUTE, SECURITY DEFINER, unused)
DROP FUNCTION IF EXISTS public.count_estimate(text);

-- 2. Drop unused check_rate_limit 4-param overload (replaced by 5-param version)
DROP FUNCTION IF EXISTS public.check_rate_limit(uuid, text, int, int);

-- 3. Fix search_path on check_rate_limit 5-param version (prevents function hijacking)
ALTER FUNCTION public.check_rate_limit(uuid, text, int, int, inet)
  SET search_path = 'public';

-- 4. Revoke anon/PUBLIC execute on SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.check_rate_limit(uuid, text, int, int, inet) FROM anon, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_category_verses_random_paginated(int, int, int, text) FROM anon, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_random_category_verses(int, int) FROM anon, PUBLIC;
