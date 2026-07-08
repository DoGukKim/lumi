-- 레거시 카운터 철거: 원장(notification_log)이 sent_today/sent_date를 대체 (v20 배포 후 적용)
-- 참조 객체 확인 완료: increment_notification_sent / protect_notification_counters /
-- get_enabled_users_with_tokens 3개뿐 (모두 이 마이그레이션에서 처리)
DROP TRIGGER trg_protect_notification_counters ON public.notification_settings;
DROP FUNCTION public.protect_notification_counters();
DROP FUNCTION public.increment_notification_sent(uuid[], date);

-- 카운터 컬럼 제외 재생성 (반환 타입 변경 → DROP 후 CREATE, 권한 재적용: 20260630080118 패턴)
DROP FUNCTION public.get_enabled_users_with_tokens();

CREATE FUNCTION public.get_enabled_users_with_tokens()
RETURNS TABLE(user_id uuid, count smallint, start_hour smallint, end_hour smallint, timezone text, token text, updated_at timestamptz)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT ns.user_id, ns.count, ns.start_hour, ns.end_hour, ns.timezone, pt.token, ns.updated_at
  FROM notification_settings ns
  INNER JOIN push_tokens pt ON pt.user_id = ns.user_id
  WHERE ns.enabled = true;
$$;

REVOKE ALL ON FUNCTION public.get_enabled_users_with_tokens() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_enabled_users_with_tokens() TO service_role;

ALTER TABLE public.notification_settings
  DROP COLUMN sent_today,
  DROP COLUMN sent_date;

-- notification_log 30일 퍼지 (20260316121309 패턴, 03:15 UTC로 기존 퍼지와 분산)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.schedule(
      'purge-old-notification-log',
      '15 3 * * *',
      $cron$
      DELETE FROM public.notification_log
      WHERE sent_date < current_date - 30;
      $cron$
    );
  END IF;
END;
$$;