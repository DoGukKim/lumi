-- pg_cron은 실행 이력을 스스로 지우지 않아 cron.job_run_details가 118MB까지 커짐 (DB 198MB 중, 무료 한도 500MB).
-- DELETE는 파일 크기를 줄이지 못하므로 쌓인 이력은 한 번 TRUNCATE하고, 이후 7일 지난 이력을 매일 삭제
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    TRUNCATE cron.job_run_details;

    PERFORM cron.schedule(
      'purge-cron-history',
      '30 3 * * *',
      $cron$
      DELETE FROM cron.job_run_details
      WHERE start_time < now() - interval '7 days';
      $cron$
    );
  END IF;
END;
$$;
