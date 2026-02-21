-- Fix RLS InitPlan: wrap auth.uid() in (select ...) to prevent per-row re-evaluation
-- Addresses Supabase Advisor warning: auth_rls_initplan on ai_feedback_logs

-- 1. Drop existing policies
DROP POLICY IF EXISTS "Users can insert own feedback" ON public.ai_feedback_logs;
DROP POLICY IF EXISTS "Users can delete own feedback" ON public.ai_feedback_logs;
DROP POLICY IF EXISTS "Users can read own feedback" ON public.ai_feedback_logs;

-- 2. Recreate with (select auth.uid()) for single evaluation
CREATE POLICY "Users can insert own feedback"
  ON public.ai_feedback_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (device_id = (select auth.uid())::text);

CREATE POLICY "Users can delete own feedback"
  ON public.ai_feedback_logs
  FOR DELETE
  TO authenticated
  USING (device_id = (select auth.uid())::text);

CREATE POLICY "Users can read own feedback"
  ON public.ai_feedback_logs
  FOR SELECT
  TO authenticated
  USING (device_id = (select auth.uid())::text);
