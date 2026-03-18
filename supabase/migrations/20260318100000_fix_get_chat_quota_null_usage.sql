-- fix: get_chat_quota에서 free_chat_usage 행이 없는 유저의 v_usage NULL 문제 수정
-- 한 번도 채팅하지 않은 유저 → SELECT INTO가 NULL 반환 → remaining이 0으로 계산되던 버그

CREATE OR REPLACE FUNCTION public.get_chat_quota(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_premium      boolean := false;
  v_usage           int     := 0;
  v_base_limit      int     := 10;
  v_effective_limit int     := 0;
BEGIN
  IF p_user_id != auth.uid() THEN
    RETURN jsonb_build_object('error', 'UNAUTHORIZED');
  END IF;

  SELECT us.is_premium INTO v_is_premium
  FROM user_subscriptions us
  WHERE us.user_id = p_user_id;

  v_is_premium := COALESCE(v_is_premium, false);

  IF v_is_premium THEN
    RETURN jsonb_build_object('remaining', -1, 'limit', -1, 'is_premium', true);
  END IF;

  SELECT COALESCE(fcu.lifetime_usage, 0) INTO v_usage
  FROM free_chat_usage fcu
  WHERE fcu.user_id = p_user_id;

  v_usage := COALESCE(v_usage, 0);  -- 행 부재 시 NULL → 0

  SELECT v_base_limit + COALESCE(SUM(cqr.amount), 0) INTO v_effective_limit
  FROM chat_quota_rewards cqr
  WHERE cqr.user_id = p_user_id
    AND (cqr.expires_at IS NULL OR cqr.expires_at > now());

  RETURN jsonb_build_object(
    'remaining', GREATEST(0, v_effective_limit - v_usage),
    'limit', v_effective_limit,
    'is_premium', false
  );
END;
$$;

-- 권한: authenticated 사용자만 호출 가능
REVOKE ALL ON FUNCTION public.get_chat_quota(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_chat_quota(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_chat_quota(uuid) TO service_role;

-- ROLLBACK:
-- DROP FUNCTION IF EXISTS public.get_chat_quota(uuid);
