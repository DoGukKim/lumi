CREATE TABLE public.ai_feedback_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id text NOT NULL,
  user_query text NOT NULL,
  ai_response text NOT NULL,
  vote_type text NOT NULL CHECK (vote_type IN ('LIKE', 'DISLIKE')),
  reason_tag text,
  message_id text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX idx_feedback_message_id ON public.ai_feedback_logs (message_id);
CREATE INDEX idx_feedback_device_id ON public.ai_feedback_logs (device_id);

ALTER TABLE public.ai_feedback_logs ENABLE ROW LEVEL SECURITY;
