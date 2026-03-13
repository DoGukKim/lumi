-- Fix search_path mutable warning for protect_notification_counters
-- Rollback: CREATE OR REPLACE FUNCTION without SET search_path
CREATE OR REPLACE FUNCTION public.protect_notification_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF current_setting('role') = 'authenticated' THEN
    NEW.sent_today := OLD.sent_today;
    NEW.sent_date := OLD.sent_date;
  END IF;
  RETURN NEW;
END;
$$;
