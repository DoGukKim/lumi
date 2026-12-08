-- 원장(notification_log) 방식에서 scheduled_notifications로 전환. 발송 크론을 멈춘 상태에서 적용하고 v24를 배포한다.

-- 오늘 이미 보낸 횟수가 이어지도록 최근 발송 기록을 이관
INSERT INTO public.scheduled_notifications
  (user_id, service_date, scheduled_at, expires_at, status, claimed_at, sent_at)
SELECT user_id, sent_date, created_at, created_at, 'sent', created_at, created_at
FROM public.notification_log
WHERE status = 'accepted' AND sent_date >= current_date - 2;

-- 켜져 있고 토큰이 있는 사용자의 첫 스케줄
SELECT public.plan_user_notifications(ns.user_id, true)
FROM public.notification_settings ns
WHERE ns.enabled
  AND EXISTS (SELECT 1 FROM public.push_tokens pt WHERE pt.user_id = ns.user_id);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    -- 매시 2분: 내일치 스케줄 생성 (5분 단위 발송 tick과 겹치지 않는 분)
    PERFORM cron.schedule(
      'plan-notifications',
      '2 * * * *',
      $cron$ SELECT public.plan_upcoming_notifications(); $cron$
    );

    -- 30일 퍼지 (03:20 UTC로 기존 퍼지와 분산)
    PERFORM cron.schedule(
      'purge-old-scheduled-notifications',
      '20 3 * * *',
      $cron$
      DELETE FROM public.scheduled_notifications
      WHERE service_date < current_date - 30;
      $cron$
    );
  END IF;
END;
$$;
