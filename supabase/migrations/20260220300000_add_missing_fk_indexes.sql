-- Add missing indexes on foreign key columns

CREATE INDEX IF NOT EXISTS idx_book_names_language_id ON public.book_names (language_id);
CREATE INDEX IF NOT EXISTS idx_translations_book_id ON public.translations (book_id);
CREATE INDEX IF NOT EXISTS idx_versions_language_id ON public.versions (language_id);
