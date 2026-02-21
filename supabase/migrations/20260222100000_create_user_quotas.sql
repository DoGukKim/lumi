-- user_quotas: Tracks lifetime LLM chat usage per user
-- Incremented by check_chat_access RPC on each successful free-tier request

CREATE TABLE public.user_quotas (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  lifetime_usage int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_quotas ENABLE ROW LEVEL SECURITY;

-- Users can only read their own quota
CREATE POLICY "Users can read own quota"
  ON public.user_quotas
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));
