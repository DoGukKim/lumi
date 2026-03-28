-- Drop unused indexes on small reference tables
-- book_names already has uq_book_language(book_id, language_id) covering language_id queries
-- versions is a small static lookup table where seq scan is more efficient
DROP INDEX IF EXISTS public.idx_book_names_language_id;
DROP INDEX IF EXISTS public.idx_versions_language_id;
