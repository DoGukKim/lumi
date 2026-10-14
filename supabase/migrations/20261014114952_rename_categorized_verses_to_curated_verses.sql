-- categorized_verses → curated_verses, categorized_verse_categories → curated_verse_categories
-- (FK 컬럼 categorized_verse_id → curated_verse_id, 제약조건·인덱스·시퀀스 이름 포함)
-- 문자열 본문 함수는 rename을 따라가지 않아 참조 RPC 3개를 재정의. 반환 시그니처 불변.
-- CREATE OR REPLACE 유지 필수: DROP 후 재생성하면 default privileges가 anon/authenticated EXECUTE를 재부여함.
SET LOCAL lock_timeout = '5s';

ALTER TABLE public.categorized_verses RENAME TO curated_verses;
ALTER TABLE public.categorized_verse_categories RENAME TO curated_verse_categories;
ALTER TABLE public.curated_verse_categories RENAME COLUMN categorized_verse_id TO curated_verse_id;

ALTER TABLE public.curated_verses RENAME CONSTRAINT categorized_verses_pkey TO curated_verses_pkey;
ALTER TABLE public.curated_verses RENAME CONSTRAINT categorized_verses_book_id_fkey TO curated_verses_book_id_fkey;
ALTER TABLE public.curated_verse_categories RENAME CONSTRAINT categorized_verse_categories_pkey TO curated_verse_categories_pkey;
ALTER TABLE public.curated_verse_categories RENAME CONSTRAINT categorized_verse_categories_categorized_verse_id_fkey TO curated_verse_categories_curated_verse_id_fkey;
ALTER TABLE public.curated_verse_categories RENAME CONSTRAINT categorized_verse_categories_category_id_fkey TO curated_verse_categories_category_id_fkey;

ALTER INDEX public.idx_categorized_verses_uniqueness RENAME TO idx_curated_verses_uniqueness;

ALTER SEQUENCE public.categorized_verses_id_seq RENAME TO curated_verses_id_seq;

CREATE OR REPLACE FUNCTION public.get_category_verses_random_paginated(p_category_id integer DEFAULT NULL::integer, p_limit integer DEFAULT 50, p_offset integer DEFAULT 0, p_seed text DEFAULT ''::text)
 RETURNS TABLE(id integer, content text, book_name character varying, chapter integer, verse integer, book_id integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
BEGIN
  RETURN QUERY
  SELECT
    cv.id,
    v.content,
    bn.name AS book_name,
    cv.chapter,
    cv.verse,
    cv.book_id
  FROM public.curated_verses cv
  JOIN public.book_names bn ON cv.book_id = bn.book_id
    AND bn.language_id = (SELECT l.id FROM public.languages l WHERE l.code = 'ko')
  JOIN public.verses v ON cv.book_id = v.book_id
    AND cv.chapter = v.chapter AND cv.verse = v.verse
  WHERE (p_category_id IS NULL OR EXISTS (
    SELECT 1 FROM public.curated_verse_categories cvc
    WHERE cvc.curated_verse_id = cv.id AND cvc.category_id = p_category_id
  ))
  ORDER BY md5(cv.id::text || p_seed)
  LIMIT p_limit
  OFFSET p_offset;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_random_category_verses(p_category_id integer DEFAULT NULL::integer, p_limit integer DEFAULT 5)
 RETURNS TABLE(id integer, content text, book_name character varying, chapter integer, verse integer, book_id integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
BEGIN
  RETURN QUERY
  SELECT
    cv.id,
    v.content,
    bn.name AS book_name,
    cv.chapter,
    cv.verse,
    cv.book_id
  FROM public.curated_verses cv
  JOIN public.book_names bn ON cv.book_id = bn.book_id
    AND bn.language_id = (SELECT l.id FROM public.languages l WHERE l.code = 'ko')
  JOIN public.verses v ON cv.book_id = v.book_id
    AND cv.chapter = v.chapter AND cv.verse = v.verse
  WHERE (p_category_id IS NULL OR EXISTS (
    SELECT 1 FROM public.curated_verse_categories cvc
    WHERE cvc.curated_verse_id = cv.id AND cvc.category_id = p_category_id
  ))
  ORDER BY RANDOM()
  LIMIT p_limit;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_random_verse_for_notification()
 RETURNS TABLE(id integer, content text, book_name text, chapter smallint, verse smallint, book_id integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT cv.id, v.content, bn.name AS book_name, cv.chapter, cv.verse, cv.book_id
  FROM curated_verses cv
  JOIN verses v ON v.book_id = cv.book_id AND v.chapter = cv.chapter AND v.verse = cv.verse
  JOIN book_names bn ON bn.book_id = cv.book_id AND bn.language_id = 1
  ORDER BY random()
  LIMIT 1;
$function$;
