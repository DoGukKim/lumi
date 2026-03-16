-- Add periodic data purge cron jobs for rate_limits and ai_feedback_logs
-- rate_limits: 기존 check_rate_limit() 내 인라인 DELETE 제거, cron으로 대체
-- ai_feedback_logs: 90일 이상 된 레코드 주기적 삭제

-- 1. ai_feedback_logs.created_at 인덱스 추가 (DELETE 시 full scan 방지)
CREATE INDEX IF NOT EXISTS idx_ai_feedback_logs_created_at
  ON public.ai_feedback_logs (created_at);

-- 2. check_rate_limit() 함수에서 인라인 DELETE 제거
-- CREATE OR REPLACE는 기존 REVOKE/GRANT 권한을 변경하지 않음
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

  RETURN true;
END;
$$;

-- 3. pg_cron 작업 등록
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    -- 매일 03:00 UTC: 24시간 이상 된 rate_limits 삭제
    PERFORM cron.schedule(
      'purge-expired-rate-limits',
      '0 3 * * *',
      $cron$
      DELETE FROM public.rate_limits
      WHERE created_at < now() - interval '24 hours';
      $cron$
    );

    -- 매주 일요일 04:00 UTC: 90일 이상 된 ai_feedback_logs 삭제
    PERFORM cron.schedule(
      'purge-old-ai-feedback-logs',
      '0 4 * * 0',
      $cron$
      DELETE FROM public.ai_feedback_logs
      WHERE created_at < now() - interval '90 days';
      $cron$
    );
  END IF;
END;
$$;

-- Rollback:
-- DROP INDEX IF EXISTS idx_ai_feedback_logs_created_at;
-- SELECT cron.unschedule('purge-expired-rate-limits');
-- SELECT cron.unschedule('purge-old-ai-feedback-logs');
-- (check_rate_limit 롤백은 20260312170000 마이그레이션 재적용)
