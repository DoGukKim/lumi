-- 배열 설계(category_ids) 잔재 트리거 제거. 참조 컬럼이 없어 curated_verses의 INSERT/UPDATE를 런타임 에러로 막고 있었음.
-- 카테고리 무결성은 curated_verse_categories의 FK가 보장.
DROP TRIGGER IF EXISTS trigger_check_category_ids ON public.curated_verses;
DROP FUNCTION IF EXISTS public.check_category_ids_integrity();
