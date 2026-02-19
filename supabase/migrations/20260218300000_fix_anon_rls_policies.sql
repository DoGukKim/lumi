-- Fix auth_allow_anonymous_sign_ins security warning
-- Replace public/anon RLS policies with authenticated-only policies
-- All app users have authenticated role via signInAnonymously()

-- book_names
DROP POLICY IF EXISTS "Public read access" ON public.book_names;
CREATE POLICY "Authenticated read access"
  ON public.book_names
  FOR SELECT
  TO authenticated
  USING (true);

-- books
DROP POLICY IF EXISTS "Public read access" ON public.books;
CREATE POLICY "Authenticated read access"
  ON public.books
  FOR SELECT
  TO authenticated
  USING (true);

-- categories
DROP POLICY IF EXISTS "Public read access" ON public.categories;
CREATE POLICY "Authenticated read access"
  ON public.categories
  FOR SELECT
  TO authenticated
  USING (true);

-- categorized_verses
DROP POLICY IF EXISTS "Enable read access for all users" ON public.categorized_verses;
CREATE POLICY "Authenticated read access"
  ON public.categorized_verses
  FOR SELECT
  TO authenticated
  USING (true);

-- languages
DROP POLICY IF EXISTS "Public read access" ON public.languages;
CREATE POLICY "Authenticated read access"
  ON public.languages
  FOR SELECT
  TO authenticated
  USING (true);

-- translations
DROP POLICY IF EXISTS "Public read access" ON public.translations;
CREATE POLICY "Authenticated read access"
  ON public.translations
  FOR SELECT
  TO authenticated
  USING (true);

-- versions
DROP POLICY IF EXISTS "Public read access" ON public.versions;
CREATE POLICY "Authenticated read access"
  ON public.versions
  FOR SELECT
  TO authenticated
  USING (true);
