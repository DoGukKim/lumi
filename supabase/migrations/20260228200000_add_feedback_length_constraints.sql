-- Add length constraints to ai_feedback_logs to prevent unbounded text storage
-- Matches client-side validation limits in submitFeedback.ts

ALTER TABLE public.ai_feedback_logs
  ADD CONSTRAINT chk_user_query_length CHECK (length(user_query) <= 2000),
  ADD CONSTRAINT chk_ai_response_length CHECK (length(ai_response) <= 10000),
  ADD CONSTRAINT chk_feedback_detail_length CHECK (feedback_detail IS NULL OR length(feedback_detail) <= 2000),
  ADD CONSTRAINT chk_reason_tag_length CHECK (reason_tag IS NULL OR length(reason_tag) <= 200);
