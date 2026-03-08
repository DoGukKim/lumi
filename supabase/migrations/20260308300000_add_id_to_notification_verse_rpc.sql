-- Drop existing function first (return type changed)
DROP FUNCTION IF EXISTS public.get_random_verse_for_notification();

-- Recreate with id and book_id in return type
CREATE OR REPLACE FUNCTION public.get_random_verse_for_notification()
RETURNS TABLE (
  id integer,
  content text,
  book_name text,
  chapter smallint,
  verse smallint,
  book_id integer
)
LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$
  SELECT cv.id, t.content, bn.name AS book_name, cv.chapter, cv.verse, cv.book_id
  FROM categorized_verses cv
  JOIN translations t ON t.book_id = cv.book_id AND t.chapter = cv.chapter AND t.verse = cv.verse
  JOIN book_names bn ON bn.book_id = cv.book_id AND bn.language_id = 1
  ORDER BY random()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_random_verse_for_notification FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_random_verse_for_notification TO service_role;
