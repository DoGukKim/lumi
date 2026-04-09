-- 법적 문서 버전 목록 조회
CREATE OR REPLACE FUNCTION get_legal_document_versions(p_type varchar)
RETURNS TABLE(id integer, version_date date)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ld.id, ld.version_date
  FROM legal_documents ld
  WHERE ld.type = p_type
    AND ld.is_active = true
  ORDER BY ld.version_date DESC;
$$;

-- 법적 문서 단건 조회
CREATE OR REPLACE FUNCTION get_legal_document(p_type varchar, p_version_date date)
RETURNS TABLE(id integer, type varchar, version_date date, content text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ld.id, ld.type, ld.version_date, ld.content
  FROM legal_documents ld
  WHERE ld.type = p_type
    AND ld.version_date = p_version_date
    AND ld.is_active = true
  LIMIT 1;
$$;

-- 권한 부여: 비로그인/로그인 모두 조회 가능
GRANT EXECUTE ON FUNCTION get_legal_document_versions(varchar) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_legal_document(varchar, date) TO anon, authenticated;
