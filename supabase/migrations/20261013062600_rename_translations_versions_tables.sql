-- translations → verses, versions → bible_versions (제약조건·인덱스·시퀀스 이름 포함, 컬럼명 불변)
-- 문자열 본문 함수는 rename을 따라가지 않아 참조 RPC 4개를 재정의. CREATE OR REPLACE 유지 필수:
-- DROP 후 재생성하면 default privileges가 anon/authenticated EXECUTE를 재부여함.
SET LOCAL lock_timeout = '5s';

ALTER TABLE public.versions RENAME TO bible_versions;
ALTER TABLE public.translations RENAME TO verses;

ALTER TABLE public.bible_versions RENAME CONSTRAINT versions_pkey TO bible_versions_pkey;
ALTER TABLE public.bible_versions RENAME CONSTRAINT versions_code_key TO bible_versions_code_key;
ALTER TABLE public.bible_versions RENAME CONSTRAINT versions_language_id_fkey TO bible_versions_language_id_fkey;
ALTER TABLE public.verses RENAME CONSTRAINT translations_pkey TO verses_pkey;
ALTER TABLE public.verses RENAME CONSTRAINT uq_translation TO uq_verse;
ALTER TABLE public.verses RENAME CONSTRAINT translations_book_id_fkey TO verses_book_id_fkey;
ALTER TABLE public.verses RENAME CONSTRAINT translations_version_id_fkey TO verses_version_id_fkey;

ALTER INDEX public.idx_versions_language_id RENAME TO idx_bible_versions_language_id;
ALTER INDEX public.idx_translations_book_id RENAME TO idx_verses_book_id;
ALTER INDEX public.idx_translations_read RENAME TO idx_verses_read;
ALTER INDEX public.idx_translations_search RENAME TO idx_verses_search;

ALTER SEQUENCE public.versions_id_seq RENAME TO bible_versions_id_seq;
ALTER SEQUENCE public.translations_id_seq RENAME TO verses_id_seq;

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
  FROM public.categorized_verses cv
  JOIN public.book_names bn ON cv.book_id = bn.book_id
    AND bn.language_id = (SELECT l.id FROM public.languages l WHERE l.code = 'ko')
  JOIN public.verses v ON cv.book_id = v.book_id
    AND cv.chapter = v.chapter AND cv.verse = v.verse
  WHERE (p_category_id IS NULL OR EXISTS (
    SELECT 1 FROM public.categorized_verse_categories cvc
    WHERE cvc.categorized_verse_id = cv.id AND cvc.category_id = p_category_id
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
  FROM public.categorized_verses cv
  JOIN public.book_names bn ON cv.book_id = bn.book_id
    AND bn.language_id = (SELECT l.id FROM public.languages l WHERE l.code = 'ko')
  JOIN public.verses v ON cv.book_id = v.book_id
    AND cv.chapter = v.chapter AND cv.verse = v.verse
  WHERE (p_category_id IS NULL OR EXISTS (
    SELECT 1 FROM public.categorized_verse_categories cvc
    WHERE cvc.categorized_verse_id = cv.id AND cvc.category_id = p_category_id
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
  FROM categorized_verses cv
  JOIN verses v ON v.book_id = cv.book_id AND v.chapter = cv.chapter AND v.verse = cv.verse
  JOIN book_names bn ON bn.book_id = cv.book_id AND bn.language_id = 1
  ORDER BY random()
  LIMIT 1;
$function$;

CREATE OR REPLACE FUNCTION public.search_bible(search_term text, result_limit integer DEFAULT 20)
 RETURNS TABLE(book_name text, chapter integer, verse integer, content text)
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
    RETURN QUERY
    SELECT
        bn.name::TEXT,
        v.chapter,
        v.verse,
        v.content::TEXT
    FROM verses v
    JOIN books b ON v.book_id = b.id
    JOIN book_names bn ON b.id = bn.book_id
    WHERE v.content ILIKE '%' || search_term || '%'
    ORDER BY b.order_num, v.chapter, v.verse
    LIMIT result_limit;
END;
$function$;
