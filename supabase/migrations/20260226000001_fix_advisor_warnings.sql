-- Fix Supabase Advisor warnings
-- Addresses: function_search_path_mutable, extension_in_public, auth_rls_initplan, unused_index

-- ============================================================
-- 1. Performance: Remove unused indexes
-- ============================================================
DROP INDEX IF EXISTS idx_notes_deleted;
DROP INDEX IF EXISTS idx_notes_title_extracted;
DROP INDEX IF EXISTS idx_notes_content_fts;
DROP INDEX IF EXISTS idx_notes_content_trgm;

-- ============================================================
-- 2. Performance: Fix RLS policies to avoid per-row re-evaluation
-- Replace auth.uid() with (select auth.uid()) in all notes policies
-- ============================================================
DROP POLICY IF EXISTS "users_select_own_notes" ON notes;
DROP POLICY IF EXISTS "users_insert_own_notes" ON notes;
DROP POLICY IF EXISTS "users_update_own_notes" ON notes;
DROP POLICY IF EXISTS "users_delete_own_notes" ON notes;

CREATE POLICY "users_select_own_notes"
  ON notes FOR SELECT
  USING ((select auth.uid()) = user_id);

CREATE POLICY "users_insert_own_notes"
  ON notes FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "users_update_own_notes"
  ON notes FOR UPDATE
  USING ((select auth.uid()) = user_id);

CREATE POLICY "users_delete_own_notes"
  ON notes FOR DELETE
  USING ((select auth.uid()) = user_id);

-- ============================================================
-- 3. Security: Move pg_trgm extension out of public schema
-- ============================================================
CREATE SCHEMA IF NOT EXISTS extensions;
ALTER EXTENSION pg_trgm SET SCHEMA extensions;

-- ============================================================
-- 4. Security: Fix function search_path (set to '' to prevent hijacking)
-- All functions use schema-qualified names internally
-- ============================================================

-- 4a. update_updated_at (trigger function)
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = '';

-- 4b. search_notes_advanced
CREATE OR REPLACE FUNCTION public.search_notes_advanced(
  p_keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  p_tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  p_date_start TIMESTAMPTZ DEFAULT NULL,
  p_date_end TIMESTAMPTZ DEFAULT NULL,
  p_operator TEXT DEFAULT 'AND'
)
RETURNS SETOF public.notes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_keyword TEXT;
  v_tag TEXT;
  v_base_query TEXT;
  v_keyword_conditions TEXT[] := ARRAY[]::TEXT[];
  v_tag_conditions TEXT[] := ARRAY[]::TEXT[];
  v_date_conditions TEXT[] := ARRAY[]::TEXT[];
  v_all_conditions TEXT[];
  v_final_where TEXT;
  v_join_operator TEXT;
BEGIN
  -- Check authentication
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Validate operator
  IF p_operator NOT IN ('AND', 'OR') THEN
    p_operator := 'AND';
  END IF;

  v_join_operator := ' ' || p_operator || ' ';

  -- Build keyword conditions using ILIKE pattern matching
  FOREACH v_keyword IN ARRAY p_keywords
  LOOP
    IF v_keyword IS NOT NULL AND v_keyword <> '' THEN
      v_keyword_conditions := array_append(
        v_keyword_conditions,
        format('content ILIKE %L', '%' || v_keyword || '%')
      );
    END IF;
  END LOOP;

  -- Build tag conditions
  FOREACH v_tag IN ARRAY p_tags
  LOOP
    IF v_tag IS NOT NULL AND v_tag <> '' THEN
      -- Remove leading # if present
      v_tag := ltrim(v_tag, '#');
      v_tag_conditions := array_append(
        v_tag_conditions,
        format('content ILIKE %L', '%#' || v_tag || '%')
      );
    END IF;
  END LOOP;

  -- Build date conditions
  IF p_date_start IS NOT NULL THEN
    v_date_conditions := array_append(
      v_date_conditions,
      format('created_at >= %L', p_date_start)
    );
  END IF;

  IF p_date_end IS NOT NULL THEN
    v_date_conditions := array_append(
      v_date_conditions,
      format('created_at <= %L', p_date_end)
    );
  END IF;

  -- Combine all conditions
  v_all_conditions := v_keyword_conditions || v_tag_conditions;

  -- Build the final WHERE clause
  IF array_length(v_all_conditions, 1) > 0 THEN
    v_final_where := '(' || array_to_string(v_all_conditions, v_join_operator) || ')';
  ELSE
    -- No keyword/tag conditions and no date conditions - return empty result
    IF array_length(v_date_conditions, 1) IS NULL OR array_length(v_date_conditions, 1) = 0 THEN
      RETURN;
    END IF;
    v_final_where := 'TRUE';
  END IF;

  -- Add date conditions (always AND)
  IF array_length(v_date_conditions, 1) > 0 THEN
    v_final_where := v_final_where || ' AND ' || array_to_string(v_date_conditions, ' AND ');
  END IF;

  -- Execute the dynamic query using auth.uid() for security
  RETURN QUERY EXECUTE format(
    'SELECT * FROM public.notes WHERE user_id = %L AND deleted_at IS NULL AND %s ORDER BY created_at DESC',
    auth.uid(),
    v_final_where
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.search_notes_advanced TO authenticated;

-- 4c. get_recent_tags
CREATE OR REPLACE FUNCTION public.get_recent_tags(
  p_user_id UUID,
  p_limit INTEGER DEFAULT 20
)
RETURNS TABLE(tag TEXT, frequency BIGINT, last_used TIMESTAMPTZ)
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT
    (regexp_matches(n.content, '#([\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+)', 'g'))[1] AS tag,
    COUNT(*) as frequency,
    MAX(n.created_at) as last_used
  FROM public.notes n
  WHERE n.user_id = p_user_id AND n.deleted_at IS NULL
  GROUP BY 1
  ORDER BY last_used DESC, frequency DESC
  LIMIT p_limit;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_recent_tags TO authenticated;

-- 4d. get_quoting_notes
CREATE OR REPLACE FUNCTION public.get_quoting_notes(p_note_id UUID)
RETURNS SETOF public.notes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  RETURN QUERY
  SELECT * FROM public.notes
  WHERE repost_of_id = p_note_id
    AND user_id = auth.uid()
    AND deleted_at IS NULL
  ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_quoting_notes TO authenticated;

COMMENT ON FUNCTION public.get_quoting_notes IS 'Returns notes that quote (repost) the specified note, for the authenticated user';

-- 4e. get_reply_notes
CREATE OR REPLACE FUNCTION public.get_reply_notes(p_note_id UUID)
RETURNS SETOF public.notes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  RETURN QUERY
  SELECT * FROM public.notes
  WHERE reply_to_id = p_note_id
    AND user_id = auth.uid()
    AND deleted_at IS NULL
  ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_reply_notes TO authenticated;

COMMENT ON FUNCTION public.get_reply_notes IS 'Returns notes that reply to the specified note, for the authenticated user';
