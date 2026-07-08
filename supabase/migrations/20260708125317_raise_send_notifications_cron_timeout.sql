-- send-push-notifications tick의 pg_net 타임아웃을 기본 5s → 120s로 명시.
-- receipt 폴링 추가로 tick이 5s를 넘을 수 있고, 함수 발송 데드라인(90s)·wall clock(150s)과
-- 정합시킴. 명령 본문은 기존과 동일하고 timeout_milliseconds만 추가.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule('send-push-notifications');
    PERFORM cron.schedule(
      'send-push-notifications',
      '*/5 * * * *',
      $cron$
      SELECT net.http_post(
        url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url' LIMIT 1)
               || '/functions/v1/send-notifications',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key' LIMIT 1)
        ),
        body := '{}'::jsonb,
        timeout_milliseconds := 120000
      );
      $cron$
    );
  END IF;
END;
$$;