CREATE TABLE public.notification_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  count smallint NOT NULL DEFAULT 3 CHECK (count BETWEEN 1 AND 5),
  start_hour smallint NOT NULL DEFAULT 9 CHECK (start_hour BETWEEN 0 AND 23),
  start_minute smallint NOT NULL DEFAULT 0 CHECK (start_minute BETWEEN 0 AND 59),
  end_hour smallint NOT NULL DEFAULT 22 CHECK (end_hour BETWEEN 0 AND 23),
  end_minute smallint NOT NULL DEFAULT 0 CHECK (end_minute BETWEEN 0 AND 59),
  timezone text NOT NULL DEFAULT 'Asia/Seoul',
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "read_own" ON public.notification_settings FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY "insert_own" ON public.notification_settings FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "update_own" ON public.notification_settings FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()));
