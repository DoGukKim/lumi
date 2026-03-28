-- Fix: check_rate_limit rate limit poisoning vulnerability
-- 공격자가 다른 사용자의 UUID로 직접 호출하여 rate limit 레코드를 삽입하는 것을 방지

-- 1. Defense-in-depth: auth.uid() 검증 추가
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_user_id uuid,
  p_endpoint text,
  p_max_requests integer,
  p_window_seconds integer,
  p_ip_address inet DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_request_count integer;
  v_window_start timestamptz;
BEGIN
  -- 호출자가 자신의 uid와 일치하는지 검증
  -- SECURITY DEFINER 함수(check_chat_access) 내부 호출 시 auth.uid()는 원래 호출자의 uid
  IF p_user_id != auth.uid() THEN
    RETURN false;
  END IF;

  v_window_start := now() - (p_window_seconds || ' seconds')::interval;

  SELECT count(*)
  INTO v_request_count
  FROM public.rate_limits
  WHERE user_id = p_user_id
    AND endpoint = p_endpoint
    AND created_at >= v_window_start;

  IF v_request_count >= p_max_requests THEN
    RETURN false;
  END IF;

  INSERT INTO public.rate_limits (user_id, endpoint, ip_address)
  VALUES (p_user_id, p_endpoint, p_ip_address);

  DELETE FROM public.rate_limits
  WHERE created_at < now() - interval '24 hours';

  RETURN true;
END;
$$;

-- 2. 근본 수정: authenticated 역할에서 직접 호출 권한 회수
-- check_rate_limit은 check_chat_access(SECURITY DEFINER) 내부에서만 호출되므로
-- authenticated 역할의 직접 호출 권한이 불필요
REVOKE EXECUTE ON FUNCTION public.check_rate_limit(uuid, text, integer, integer, inet) FROM authenticated;
