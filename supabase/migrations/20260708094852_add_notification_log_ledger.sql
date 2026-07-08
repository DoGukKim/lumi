-- 푸시 발송 원장: 세그먼트 단위 발송/유실 기록 (신뢰성 2단계 — tick 간 메이크업 + 멱등성)
-- accepted: Expo ticket 수락됨 (재발송 차단 키)
-- expired: 신선도(grace)·window 초과로 미발송 확정 (유실 회계)
-- sent_date는 세그먼트 소속일(해시 시드 날짜) — 자정 걸침 window의 자정 이후 구간은 전날
CREATE TABLE public.notification_log (
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sent_date     date NOT NULL,
  segment_index smallint NOT NULL,
  status        text NOT NULL CHECK (status IN ('accepted', 'expired')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, sent_date, segment_index)
);

-- service_role(edge function) 전용 — RLS 활성 + 정책 없음으로 anon/authenticated 차단
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;

-- 날짜 범위 조회(±1일) 및 30일 퍼지용
CREATE INDEX idx_notification_log_sent_date ON public.notification_log (sent_date);