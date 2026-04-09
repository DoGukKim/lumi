CREATE OR REPLACE FUNCTION get_categories()
RETURNS TABLE(id integer, name character varying, slug character varying)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.id, c.name, c.slug
  FROM categories c
  ORDER BY c.sort_order ASC;
$$;

GRANT EXECUTE ON FUNCTION get_categories() TO anon, authenticated;
