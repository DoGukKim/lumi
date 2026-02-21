-- Migration: Fix all ERD issues
-- Issue 1: Normalize category_ids array → join table
-- Issue 2: Add NOT NULL to FK columns
-- Issue 3: Delete orphan data
-- Issue 4: Fix FK DELETE rule to CASCADE
-- Issue 5: Rename legacy constraint names

-- =====================================================
-- Issue 2: FK columns NOT NULL
-- =====================================================
ALTER TABLE book_names ALTER COLUMN book_id SET NOT NULL;
ALTER TABLE book_names ALTER COLUMN language_id SET NOT NULL;
ALTER TABLE categorized_verses ALTER COLUMN book_id SET NOT NULL;
ALTER TABLE translations ALTER COLUMN book_id SET NOT NULL;
ALTER TABLE translations ALTER COLUMN version_id SET NOT NULL;
ALTER TABLE versions ALTER COLUMN language_id SET NOT NULL;

-- =====================================================
-- Issue 3: Delete orphan data (예레미야 33:11 - translations에 없는 구절)
-- =====================================================
DELETE FROM categorized_verses WHERE book_id = 24 AND chapter = 33 AND verse = 11;

-- =====================================================
-- Issue 1: Normalize categorized_verses.category_ids → join table
-- =====================================================

-- 1a. Create join table
CREATE TABLE public.categorized_verse_categories (
  categorized_verse_id int NOT NULL REFERENCES public.categorized_verses(id) ON DELETE CASCADE,
  category_id int NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (categorized_verse_id, category_id)
);

-- 1b. Migrate existing array data to join table
INSERT INTO public.categorized_verse_categories (categorized_verse_id, category_id)
SELECT cv.id, unnest(cv.category_ids)
FROM public.categorized_verses cv
WHERE cv.category_ids IS NOT NULL AND array_length(cv.category_ids, 1) > 0;

-- 1c. Enable RLS on new table
ALTER TABLE public.categorized_verse_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read access" ON public.categorized_verse_categories
  FOR SELECT TO authenticated USING (true);

-- 1d. Add index for category lookups
CREATE INDEX idx_cvc_category_id ON public.categorized_verse_categories(category_id);

-- 1e. Drop and recreate RPC functions (return type changes require DROP)

-- get_category_verses_random_paginated
DROP FUNCTION IF EXISTS public.get_category_verses_random_paginated(integer, integer, integer, text);
CREATE FUNCTION public.get_category_verses_random_paginated(
  p_category_id integer DEFAULT NULL,
  p_limit integer DEFAULT 50,
  p_offset integer DEFAULT 0,
  p_seed text DEFAULT ''
)
RETURNS TABLE(id integer, content text, book_name character varying, chapter integer, verse integer, book_id integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $function$
BEGIN
  RETURN QUERY
  SELECT
    cv.id,
    t.content,
    bn.name AS book_name,
    cv.chapter,
    cv.verse,
    cv.book_id
  FROM public.categorized_verses cv
  JOIN public.book_names bn ON cv.book_id = bn.book_id
    AND bn.language_id = (SELECT l.id FROM public.languages l WHERE l.code = 'ko')
  JOIN public.translations t ON cv.book_id = t.book_id
    AND cv.chapter = t.chapter AND cv.verse = t.verse
  WHERE (p_category_id IS NULL OR EXISTS (
    SELECT 1 FROM public.categorized_verse_categories cvc
    WHERE cvc.categorized_verse_id = cv.id AND cvc.category_id = p_category_id
  ))
  ORDER BY md5(cv.id::text || p_seed)
  LIMIT p_limit
  OFFSET p_offset;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.get_category_verses_random_paginated(int, int, int, text) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_category_verses_random_paginated(int, int, int, text) TO authenticated;

-- get_random_category_verses
DROP FUNCTION IF EXISTS public.get_random_category_verses(integer, integer);
CREATE FUNCTION public.get_random_category_verses(
  p_category_id integer DEFAULT NULL,
  p_limit integer DEFAULT 5
)
RETURNS TABLE(id integer, content text, book_name character varying, chapter integer, verse integer, book_id integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $function$
BEGIN
  RETURN QUERY
  SELECT
    cv.id,
    t.content,
    bn.name AS book_name,
    cv.chapter,
    cv.verse,
    cv.book_id
  FROM public.categorized_verses cv
  JOIN public.book_names bn ON cv.book_id = bn.book_id
    AND bn.language_id = (SELECT l.id FROM public.languages l WHERE l.code = 'ko')
  JOIN public.translations t ON cv.book_id = t.book_id
    AND cv.chapter = t.chapter AND cv.verse = t.verse
  WHERE (p_category_id IS NULL OR EXISTS (
    SELECT 1 FROM public.categorized_verse_categories cvc
    WHERE cvc.categorized_verse_id = cv.id AND cvc.category_id = p_category_id
  ))
  ORDER BY RANDOM()
  LIMIT p_limit;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.get_random_category_verses(int, int) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_random_category_verses(int, int) TO authenticated;

-- 1f. Drop old category_ids column
ALTER TABLE public.categorized_verses DROP COLUMN category_ids;

-- =====================================================
-- Issue 4: categorized_verses FK DELETE rule → CASCADE
-- =====================================================
ALTER TABLE categorized_verses DROP CONSTRAINT categorized_verses_book_id_fkey;
ALTER TABLE categorized_verses ADD CONSTRAINT categorized_verses_book_id_fkey
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE;

-- =====================================================
-- Issue 5: Rename legacy constraint names (themes → categories)
-- =====================================================
ALTER INDEX themes_pkey RENAME TO categories_pkey;
ALTER INDEX themes_slug_key RENAME TO categories_slug_key;
