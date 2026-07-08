-- 접수(ticket) ≠ 전달 갭 해소용 receipt 대기열 (푸시 신뢰성 3단계)
-- 발송 시 Expo ticket id를 적재하고, 15분 후 tick이 /push/getReceipts로 폴링:
-- ok → 행 삭제 / DeviceNotRegistered → push_tokens 삭제 / 미도착 → 유지(24h 후 포기)
CREATE TABLE public.push_receipt_queue (
  ticket_id  text PRIMARY KEY,
  token      text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- service_role(edge function) 전용 — RLS 활성 + 정책 없음으로 anon/authenticated 차단
ALTER TABLE public.push_receipt_queue ENABLE ROW LEVEL SECURITY;

-- 연령 기준 폴링·퍼지용
CREATE INDEX idx_push_receipt_queue_created_at ON public.push_receipt_queue (created_at);

-- 48시간 퍼지: 인-함수 24h 포기 처리가 실패해도 행이 무한히 남지 않도록 (20260316121309 패턴)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.schedule(
      'purge-old-push-receipts',
      '45 3 * * *',
      $cron$
      DELETE FROM public.push_receipt_queue
      WHERE created_at < now() - interval '48 hours';
      $cron$
    );
  END IF;
END;
$$;