CREATE TABLE public.rate_limits (
  user_id uuid NOT NULL,
  endpoint text NOT NULL,
  request_count int NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, endpoint)
);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_user_id uuid,
  p_endpoint text,
  p_max_requests int DEFAULT 20,
  p_window_seconds int DEFAULT 3600
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count int;
  v_window_start timestamptz;
BEGIN
  SELECT request_count, window_start
    INTO v_count, v_window_start
    FROM rate_limits
   WHERE user_id = p_user_id AND endpoint = p_endpoint
   FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO rate_limits (user_id, endpoint, request_count, window_start)
    VALUES (p_user_id, p_endpoint, 1, now());
    RETURN true;
  END IF;

  IF now() - v_window_start > make_interval(secs => p_window_seconds) THEN
    UPDATE rate_limits
       SET request_count = 1, window_start = now()
     WHERE user_id = p_user_id AND endpoint = p_endpoint;
    RETURN true;
  END IF;

  IF v_count >= p_max_requests THEN
    RETURN false;
  END IF;

  UPDATE rate_limits
     SET request_count = request_count + 1
   WHERE user_id = p_user_id AND endpoint = p_endpoint;
  RETURN true;
END;
$$;
