-- Protect sent_today / sent_date from client-side manipulation
CREATE FUNCTION public.protect_notification_counters()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF current_setting('role') = 'authenticated' THEN
    NEW.sent_today := OLD.sent_today;
    NEW.sent_date := OLD.sent_date;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_notification_counters
  BEFORE UPDATE ON public.notification_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_notification_counters();
