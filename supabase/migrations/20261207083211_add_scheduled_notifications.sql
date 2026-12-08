-- 푸시 발송 스케줄 테이블 + DB 폴링 구조 (send-notifications v24)
-- 기존에는 매 tick 해시로 발송 시각을 계산하고 "몇 번째 세그먼트를 보냈는지"로 판정해, 발송 도중
-- 설정이 바뀌면 세그먼트의 의미가 달라져 남은 알림이 유실됨.
-- 이제 발송 예정을 행으로 저장하고, 설정이 바뀌면 (설정 횟수 - 이미 보낸 횟수)를 남은 시간에 재배치한다.

-- status
--   pending: 발송 대기 / processing: 워커가 선점 / sent: Expo 접수
--   expired: 유효 시간 안에 못 보냄(유실) / failed: 보낼 기기가 없음
CREATE TABLE public.scheduled_notifications (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service_date date NOT NULL,         -- 소속일: 알림 창이 시작된 현지 날짜 (22→02시 창의 새벽 발송은 전날)
  scheduled_at timestamptz NOT NULL,  -- 발송 예정 시각. 발송 크론 주기인 5분 경계에만 놓임
  expires_at   timestamptz NOT NULL,  -- 이 시각까지 못 보내면 버림 (예정 + 15분과 창 종료 중 이른 쪽)
  status       text NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'processing', 'sent', 'expired', 'failed')),
  claimed_at   timestamptz,           -- 워커가 마지막으로 선점한 시각
  sent_at      timestamptz,
  UNIQUE (user_id, scheduled_at)
);

-- 폴링 대상만 담는 부분 인덱스 — 발송 이력이 쌓여도 커지지 않음
CREATE INDEX idx_scheduled_notifications_due
  ON public.scheduled_notifications (scheduled_at)
  WHERE status IN ('pending', 'processing');

-- service_role(edge function) 전용 — RLS 활성 + 정책 없음으로 anon/authenticated 차단
ALTER TABLE public.scheduled_notifications ENABLE ROW LEVEL SECURITY;

-- IANA 타임존 이름인지 검증. 잘못된 값이 저장되면 계획 함수의 AT TIME ZONE이 실패하므로 저장 시점에 막는다.
-- pg_timezone_names 조회는 이 프로젝트에서 800ms 이상 걸려 쓰지 않음.
-- 정규식은 'GMT+09:00' 같은 POSIX 표기를 거름 — Postgres가 부호를 반대로(UTC-9) 해석함
CREATE FUNCTION public.is_valid_timezone(p_name text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM now() AT TIME ZONE p_name;
  RETURN p_name ~ '^(UTC|GMT|[A-Za-z_]+(/[A-Za-z0-9_+-]+)+)$';
EXCEPTION WHEN invalid_parameter_value THEN
  RETURN false;
END;
$$;

ALTER TABLE public.notification_settings
  ADD CONSTRAINT notification_settings_timezone_check CHECK (public.is_valid_timezone(timezone));

-- 배치 규칙: [p_from, p_until)에 들어가는 5분 칸을 p_count등분하고, 등분마다 같은 위치(무작위)에 하나씩 놓는다.
-- 간격은 고르면서 시각은 날마다 달라짐. 칸이 모자라면 칸 수만큼만, 남은 횟수나 칸이 없으면 0행
CREATE FUNCTION public.layout_notification_slots(
  p_from timestamptz,
  p_until timestamptz,
  p_count integer
)
RETURNS SETOF timestamptz
LANGUAGE sql
VOLATILE
SET search_path TO 'public'
AS $$
  WITH room AS MATERIALIZED (
    SELECT first_tick,
           (extract(epoch FROM p_until - first_tick) / 300)::int AS ticks,
           random() AS phase
    FROM (
      -- p_from 이후 첫 5분 경계
      SELECT date_bin('5 minutes', p_from + interval '5 minutes' - interval '1 microsecond', timestamptz 'epoch')
    ) AS t(first_tick)
  )
  SELECT first_tick + floor((i + phase) * ticks / least(p_count, ticks)) * interval '5 minutes'
  FROM room
  CROSS JOIN LATERAL generate_series(0, least(p_count, ticks) - 1) AS i;
$$;

-- 한 사용자의 어제(자정을 넘는 창의 남은 구간)·오늘·내일 스케줄을 만든다.
--   p_reset = true : 설정이 바뀐 경우. 대기 행을 지우고 남은 횟수를 다시 배치
--   p_reset = false: 행이 하나도 없는 날짜만 채움
CREATE FUNCTION public.plan_user_notifications(p_user_id uuid, p_reset boolean)
RETURNS void
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  s notification_settings;
  v_now timestamptz;
BEGIN
  -- 설정 행 잠금으로 사용자 단위 직렬화 — 동시 수정이나 계획 잡이 같은 날짜를 중복 생성하지 않게 함
  SELECT * INTO s FROM notification_settings WHERE user_id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  -- 이미 선점된(processing) 행은 남겨 아래에서 보낸 횟수로 센다
  IF p_reset THEN
    DELETE FROM scheduled_notifications WHERE user_id = p_user_id AND status = 'pending';
  END IF;

  IF NOT s.enabled THEN
    RETURN;
  END IF;

  -- now()는 트랜잭션 시작 시각이라, 잠금을 기다리는 동안 지나간 tick에 새 행을 놓을 수 있음
  v_now := clock_timestamp();

  INSERT INTO scheduled_notifications (user_id, service_date, scheduled_at, expires_at)
  SELECT p_user_id, w.service_date, slot_at, least(slot_at + interval '15 minutes', w.closes_at)
  FROM (
    SELECT d AS service_date,
           (d + make_time(s.start_hour, 0, 0)) AT TIME ZONE s.timezone AS opens_at,
           (d + (s.end_hour < s.start_hour)::int + make_time(s.end_hour, 0, 0)) AT TIME ZONE s.timezone AS closes_at
    FROM (
      SELECT (v_now AT TIME ZONE s.timezone)::date + g AS d FROM generate_series(-1, 1) AS g
    ) AS days
  ) AS w
  CROSS JOIN LATERAL (
    SELECT count(*) AS planned,
           count(*) FILTER (WHERE sn.status IN ('processing', 'sent'))::int AS delivered
    FROM scheduled_notifications sn
    WHERE sn.user_id = p_user_id AND sn.service_date = w.service_date
  ) AS h
  CROSS JOIN LATERAL layout_notification_slots(
    greatest(w.opens_at, v_now), w.closes_at, s.count - h.delivered
  ) AS slot_at
  WHERE p_reset OR h.planned = 0;
END;
$$;

-- 매시 실행(pg_cron): 내일 행이 없는 사용자의 스케줄을 채운다. 토큰이 없으면 보낼 곳이 없으므로 제외.
-- 실행당 1000명까지 처리하고 나머지는 다음 실행이 이어받음 (내일치를 오늘 0시부터 만들므로 여유가 있음)
CREATE FUNCTION public.plan_upcoming_notifications()
RETURNS void
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  FOR v_user_id IN
    SELECT ns.user_id
    FROM notification_settings ns
    WHERE ns.enabled
      AND EXISTS (SELECT 1 FROM push_tokens pt WHERE pt.user_id = ns.user_id)
      AND NOT EXISTS (
        SELECT 1 FROM scheduled_notifications sn
        WHERE sn.user_id = ns.user_id
          AND sn.service_date = (now() AT TIME ZONE ns.timezone)::date + 1
      )
    LIMIT 1000
  LOOP
    -- 한 사용자의 실패가 나머지를 막지 않도록 격리
    BEGIN
      PERFORM plan_user_notifications(v_user_id, false);
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING '[Notifications] planning failed for %: %', v_user_id, SQLERRM;
    END;
  END LOOP;
END;
$$;

-- 예정 시각이 된 행을 선점해 토큰과 함께 반환 (tick마다 1회 호출).
-- SKIP LOCKED라 워커끼리 같은 행을 잡지 않고, 설정을 수정 중인 사용자의 트랜잭션도 기다리지 않음
CREATE FUNCTION public.claim_due_notifications(p_limit integer DEFAULT 1000)
RETURNS TABLE(id bigint, user_id uuid, tokens text[])
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  -- 이보다 오래 processing이면 워커가 죽은 것으로 보고 회수.
  -- edge function 최대 실행 시간(150초)보다 길고 크론 주기(5분)보다 짧아야 함
  c_lease CONSTANT interval := interval '4 minutes';
BEGIN
  -- scheduled_at 조건은 expires_at 조건에 포함되지만 부분 인덱스를 타기 위해 명시
  UPDATE scheduled_notifications AS sn SET status = 'expired'
  WHERE sn.id IN (
    SELECT o.id
    FROM scheduled_notifications o
    WHERE o.scheduled_at <= now()
      AND o.expires_at <= now()
      AND (o.status = 'pending' OR (o.status = 'processing' AND o.claimed_at < now() - c_lease))
    FOR UPDATE SKIP LOCKED
  );

  -- enabled 확인: 발송 실패로 대기 상태에 돌아온 행이, 그사이 알림을 끈 사용자에게 나가지 않게 함
  RETURN QUERY
  WITH due AS (
    SELECT sn.id
    FROM scheduled_notifications sn
    WHERE sn.scheduled_at <= now()
      AND (sn.status = 'pending' OR (sn.status = 'processing' AND sn.claimed_at < now() - c_lease))
      AND EXISTS (SELECT 1 FROM notification_settings ns WHERE ns.user_id = sn.user_id AND ns.enabled)
    ORDER BY sn.scheduled_at
    LIMIT p_limit
    FOR UPDATE OF sn SKIP LOCKED
  ), claimed AS (
    UPDATE scheduled_notifications AS sn SET status = 'processing', claimed_at = now()
    FROM due
    WHERE sn.id = due.id
    RETURNING sn.id, sn.user_id, sn.scheduled_at
  )
  SELECT c.id, c.user_id, ARRAY(SELECT pt.token FROM push_tokens pt WHERE pt.user_id = c.user_id)
  FROM claimed c
  ORDER BY c.scheduled_at;
END;
$$;

-- 선점한 행의 결과를 한 번에 기록. retry는 대기로 되돌려 유효 시간 안에서 다음 tick이 다시 보냄
CREATE FUNCTION public.complete_notifications(p_sent bigint[], p_retry bigint[], p_failed bigint[])
RETURNS void
LANGUAGE sql
SET search_path TO 'public'
AS $$
  UPDATE scheduled_notifications SET
    status = CASE
      WHEN id = ANY (p_sent) THEN 'sent'
      WHEN id = ANY (p_failed) THEN 'failed'
      ELSE 'pending'
    END,
    sent_at = CASE WHEN id = ANY (p_sent) THEN now() END
  WHERE id = ANY (p_sent || p_retry || p_failed)
    AND status = 'processing';
$$;

-- default privileges가 anon/authenticated에 EXECUTE를 부여하므로 명시적으로 회수 (서버 내부 전용, 푸시 토큰 노출 방지)
REVOKE ALL ON FUNCTION public.is_valid_timezone(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.layout_notification_slots(timestamptz, timestamptz, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.plan_user_notifications(uuid, boolean) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.plan_upcoming_notifications() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_due_notifications(integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.complete_notifications(bigint[], bigint[], bigint[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_due_notifications(integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.complete_notifications(bigint[], bigint[], bigint[]) TO service_role;
