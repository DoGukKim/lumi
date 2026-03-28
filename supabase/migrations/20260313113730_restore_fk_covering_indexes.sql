-- Restore FK covering indexes removed in 20260313203509_drop_unused_indexes
-- These indexes are required to avoid full table scans during FK integrity checks
-- when rows in the referenced languages table are modified or deleted
CREATE INDEX IF NOT EXISTS idx_book_names_language_id ON public.book_names USING btree (language_id);
CREATE INDEX IF NOT EXISTS idx_versions_language_id ON public.versions USING btree (language_id);
