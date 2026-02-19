-- Authenticated users can insert their own feedback (device_id must match their user id)
CREATE POLICY "Users can insert own feedback"
  ON public.ai_feedback_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (device_id = auth.uid()::text);

-- Authenticated users can delete their own feedback
CREATE POLICY "Users can delete own feedback"
  ON public.ai_feedback_logs
  FOR DELETE
  TO authenticated
  USING (device_id = auth.uid()::text);

-- Authenticated users can read their own feedback
CREATE POLICY "Users can read own feedback"
  ON public.ai_feedback_logs
  FOR SELECT
  TO authenticated
  USING (device_id = auth.uid()::text);
