-- Drop unused indexes identified by Supabase Advisor

DROP INDEX IF EXISTS public.idx_categories_sort_order;
DROP INDEX IF EXISTS public.idx_feedback_message_id;
DROP INDEX IF EXISTS public.idx_rate_limits_ip_address;
DROP INDEX IF EXISTS public.idx_themes_slug;
