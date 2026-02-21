-- 1. 컬럼 리네임
ALTER TABLE public.ai_feedback_logs RENAME COLUMN device_id TO user_id;

-- 2. 인덱스 리네임
ALTER INDEX idx_feedback_device_id RENAME TO idx_feedback_user_id;

-- 3. 기존 RLS 정책 삭제
DROP POLICY IF EXISTS "Users can insert own feedback" ON public.ai_feedback_logs;
DROP POLICY IF EXISTS "Users can delete own feedback" ON public.ai_feedback_logs;
DROP POLICY IF EXISTS "Users can view own feedback" ON public.ai_feedback_logs;

-- 4. 새 RLS 정책 생성 (user_id 참조)
CREATE POLICY "Users can insert own feedback"
  ON public.ai_feedback_logs FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid())::text);

CREATE POLICY "Users can view own feedback"
  ON public.ai_feedback_logs FOR SELECT TO authenticated
  USING (user_id = (select auth.uid())::text);

CREATE POLICY "Users can delete own feedback"
  ON public.ai_feedback_logs FOR DELETE TO authenticated
  USING (user_id = (select auth.uid())::text);
