-- SimpleLink Database Schema
-- ノート（メモも含む統合テーブル）

CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  content TEXT NOT NULL,
  reply_to_id UUID REFERENCES notes(id) ON DELETE SET NULL,
  repost_of_id UUID REFERENCES notes(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- タイトル抽出用（検索・ソート用）
ALTER TABLE notes
ADD COLUMN IF NOT EXISTS title_extracted TEXT
GENERATED ALWAYS AS (
  CASE
    WHEN content ~ '^#\s+.+' THEN
      SUBSTRING(content FROM '^#\s+(.+)')
    ELSE NULL
  END
) STORED;

-- インデックス
CREATE INDEX IF NOT EXISTS idx_notes_user_created ON notes(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_reply_to ON notes(reply_to_id) WHERE reply_to_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notes_repost_of ON notes(repost_of_id) WHERE repost_of_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notes_deleted ON notes(deleted_at) WHERE deleted_at IS NOT NULL;

-- タイトル検索用
CREATE INDEX IF NOT EXISTS idx_notes_title_extracted
  ON notes(title_extracted)
  WHERE title_extracted IS NOT NULL;

-- 全文検索用
CREATE INDEX IF NOT EXISTS idx_notes_content_fts
  ON notes USING GIN(to_tsvector('english', content));

-- 曖昧検索用（タグ検索もこれで対応）
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_notes_content_trgm
  ON notes USING GIN(content gin_trgm_ops);

-- updated_at自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS notes_updated_at ON notes;
CREATE TRIGGER notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- RLSを有効化
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- 既存のポリシーを削除
DROP POLICY IF EXISTS "users_select_own_notes" ON notes;
DROP POLICY IF EXISTS "users_insert_own_notes" ON notes;
DROP POLICY IF EXISTS "users_update_own_notes" ON notes;
DROP POLICY IF EXISTS "users_delete_own_notes" ON notes;

-- 閲覧権限（自分のノートのみ）
CREATE POLICY "users_select_own_notes"
  ON notes FOR SELECT
  USING (auth.uid() = user_id);

-- 作成権限
CREATE POLICY "users_insert_own_notes"
  ON notes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 更新権限
CREATE POLICY "users_update_own_notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);

-- 削除権限（物理削除用）
CREATE POLICY "users_delete_own_notes"
  ON notes FOR DELETE
  USING (auth.uid() = user_id);
-- Storage bucket and policies for note attachments

-- note-attachments bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-attachments', 'note-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies to ensure clean state
DROP POLICY IF EXISTS "users_upload_own_attachments" ON storage.objects;
DROP POLICY IF EXISTS "anyone_view_attachments" ON storage.objects;
DROP POLICY IF EXISTS "users_delete_own_attachments" ON storage.objects;
DROP POLICY IF EXISTS "users_update_own_attachments" ON storage.objects;
-- Legacy policy names (cleanup)
DROP POLICY IF EXISTS "users_upload_own_images" ON storage.objects;
DROP POLICY IF EXISTS "anyone_view_images" ON storage.objects;
DROP POLICY IF EXISTS "users_delete_own_images" ON storage.objects;

-- Upload policy: users can only upload to their own folder (/<user_id>/...)
CREATE POLICY "users_upload_own_attachments" ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- View policy: anyone can view attachments (public bucket)
CREATE POLICY "anyone_view_attachments" ON storage.objects FOR SELECT
USING (bucket_id = 'note-attachments');

-- Delete policy: users can only delete their own attachments
CREATE POLICY "users_delete_own_attachments" ON storage.objects FOR DELETE
USING (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Update policy: users can only update their own attachments
CREATE POLICY "users_update_own_attachments" ON storage.objects FOR UPDATE
USING (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
-- Advanced Search RPC Function
-- Supports keywords, tags, date filtering with AND/OR operators

CREATE OR REPLACE FUNCTION search_notes_advanced(
  p_keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  p_tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  p_date_start TIMESTAMPTZ DEFAULT NULL,
  p_date_end TIMESTAMPTZ DEFAULT NULL,
  p_operator TEXT DEFAULT 'AND'
)
RETURNS SETOF notes
LANGUAGE plpgsql
SECURITY DEFINER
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
    'SELECT * FROM notes WHERE user_id = %L AND deleted_at IS NULL AND %s ORDER BY created_at DESC',
    auth.uid(),
    v_final_where
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION search_notes_advanced TO authenticated;

-- Add comment for documentation
COMMENT ON FUNCTION search_notes_advanced IS 'Advanced search function supporting keywords, tags, date ranges with AND/OR operators';
-- 最近使用したタグを頻度順で取得するRPC関数
CREATE OR REPLACE FUNCTION get_recent_tags(
  p_user_id UUID,
  p_limit INTEGER DEFAULT 20
)
RETURNS TABLE(tag TEXT, frequency BIGINT, last_used TIMESTAMPTZ) AS $$
BEGIN
  RETURN QUERY
  SELECT
    (regexp_matches(n.content, '#([\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+)', 'g'))[1] AS tag,
    COUNT(*) as frequency,
    MAX(n.created_at) as last_used
  FROM notes n
  WHERE n.user_id = p_user_id AND n.deleted_at IS NULL
  GROUP BY 1
  ORDER BY last_used DESC, frequency DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_recent_tags TO authenticated;
-- Get notes that quote (repost) a specific note
CREATE OR REPLACE FUNCTION get_quoting_notes(p_note_id UUID)
RETURNS SETOF notes
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  RETURN QUERY
  SELECT * FROM notes
  WHERE repost_of_id = p_note_id
    AND user_id = auth.uid()
    AND deleted_at IS NULL
  ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION get_quoting_notes TO authenticated;

COMMENT ON FUNCTION get_quoting_notes IS 'Returns notes that quote (repost) the specified note, for the authenticated user';

-- Get notes that reply to a specific note
CREATE OR REPLACE FUNCTION get_reply_notes(p_note_id UUID)
RETURNS SETOF notes
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  RETURN QUERY
  SELECT * FROM notes
  WHERE reply_to_id = p_note_id
    AND user_id = auth.uid()
    AND deleted_at IS NULL
  ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION get_reply_notes TO authenticated;

COMMENT ON FUNCTION get_reply_notes IS 'Returns notes that reply to the specified note, for the authenticated user';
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
-- Fix security issues from code review (#70, #71)

-- ============================================================
-- 1. SECURITY DEFINER → SECURITY INVOKER (#70)
--    RLS が関数内でも有効になり、防御の多層化を実現
-- ============================================================

-- 1a. search_notes_advanced
CREATE OR REPLACE FUNCTION public.search_notes_advanced(
  p_keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  p_tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  p_date_start TIMESTAMPTZ DEFAULT NULL,
  p_date_end TIMESTAMPTZ DEFAULT NULL,
  p_operator TEXT DEFAULT 'AND'
)
RETURNS SETOF public.notes
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_keyword TEXT;
  v_tag TEXT;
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

-- 1b. get_quoting_notes
CREATE OR REPLACE FUNCTION public.get_quoting_notes(p_note_id UUID)
RETURNS SETOF public.notes
LANGUAGE plpgsql
SECURITY INVOKER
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

-- 1c. get_reply_notes
CREATE OR REPLACE FUNCTION public.get_reply_notes(p_note_id UUID)
RETURNS SETOF public.notes
LANGUAGE plpgsql
SECURITY INVOKER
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

-- ============================================================
-- 2. Storage UPDATE ポリシーに WITH CHECK を追加 (#71)
--    更新後の name が別ユーザーフォルダへの移動を防ぐ
-- ============================================================

DROP POLICY IF EXISTS "users_update_own_attachments" ON storage.objects;

CREATE POLICY "users_update_own_attachments" ON storage.objects FOR UPDATE
USING (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
-- Statistics functions for the activity/statistics page
-- These functions support the ノート (Notes) and ランキング (Rankings) sections

-- get_random_note: Returns a single random active note for the authenticated user
CREATE OR REPLACE FUNCTION public.get_random_note()
RETURNS SETOF public.notes
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
  WITH cnt AS (
    SELECT GREATEST(COUNT(*), 1)::BIGINT AS total
    FROM public.notes
    WHERE user_id = (SELECT auth.uid()) AND deleted_at IS NULL
  )
  SELECT n.*
  FROM public.notes n
  WHERE n.user_id = (SELECT auth.uid()) AND n.deleted_at IS NULL
  ORDER BY n.id
  OFFSET (SELECT FLOOR(random() * total)::BIGINT FROM cnt)
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_random_note TO authenticated;

-- get_most_quoted_notes: Returns top N notes by number of times they have been quoted
-- (i.e. other notes have repost_of_id pointing to them)
CREATE OR REPLACE FUNCTION public.get_most_quoted_notes(
  p_limit INTEGER DEFAULT 5
)
RETURNS TABLE(
  id UUID,
  user_id UUID,
  content TEXT,
  reply_to_id UUID,
  repost_of_id UUID,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  title_extracted TEXT,
  quote_count BIGINT
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT
    n.id,
    n.user_id,
    n.content,
    n.reply_to_id,
    n.repost_of_id,
    n.deleted_at,
    n.created_at,
    n.updated_at,
    n.title_extracted,
    COUNT(q.id)::BIGINT AS quote_count
  FROM public.notes n
  JOIN public.notes q
    ON q.repost_of_id = n.id
    AND q.user_id = (SELECT auth.uid())
    AND q.deleted_at IS NULL
  WHERE n.user_id = (SELECT auth.uid())
    AND n.deleted_at IS NULL
  GROUP BY n.id, n.user_id, n.content, n.reply_to_id, n.repost_of_id,
           n.deleted_at, n.created_at, n.updated_at, n.title_extracted
  ORDER BY quote_count DESC, n.created_at DESC
  LIMIT p_limit;
$$;

GRANT EXECUTE ON FUNCTION public.get_most_quoted_notes TO authenticated;

-- get_most_replied_notes: Returns top N notes by number of replies they have received
-- (i.e. other notes have reply_to_id pointing to them)
CREATE OR REPLACE FUNCTION public.get_most_replied_notes(
  p_limit INTEGER DEFAULT 5
)
RETURNS TABLE(
  id UUID,
  user_id UUID,
  content TEXT,
  reply_to_id UUID,
  repost_of_id UUID,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  title_extracted TEXT,
  reply_count BIGINT
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT
    n.id,
    n.user_id,
    n.content,
    n.reply_to_id,
    n.repost_of_id,
    n.deleted_at,
    n.created_at,
    n.updated_at,
    n.title_extracted,
    COUNT(r.id)::BIGINT AS reply_count
  FROM public.notes n
  JOIN public.notes r
    ON r.reply_to_id = n.id
    AND r.user_id = (SELECT auth.uid())
    AND r.deleted_at IS NULL
  WHERE n.user_id = (SELECT auth.uid())
    AND n.deleted_at IS NULL
  GROUP BY n.id, n.user_id, n.content, n.reply_to_id, n.repost_of_id,
           n.deleted_at, n.created_at, n.updated_at, n.title_extracted
  ORDER BY reply_count DESC, n.created_at DESC
  LIMIT p_limit;
$$;

GRANT EXECUTE ON FUNCTION public.get_most_replied_notes TO authenticated;
-- get_top_tags_by_frequency: Returns top N tags ordered by usage frequency
-- Unlike get_recent_tags (ordered by last_used), this orders purely by frequency DESC
-- ensuring high-frequency tags are always included regardless of recency
CREATE OR REPLACE FUNCTION public.get_top_tags_by_frequency(
  p_limit INTEGER DEFAULT 10
)
RETURNS TABLE(tag TEXT, frequency BIGINT, last_used TIMESTAMPTZ)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT
    (regexp_matches(n.content, '#([\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+)', 'g'))[1] AS tag,
    COUNT(*)::BIGINT AS frequency,
    MAX(n.created_at) AS last_used
  FROM public.notes n
  WHERE n.user_id = (SELECT auth.uid())
    AND n.deleted_at IS NULL
  GROUP BY 1
  ORDER BY frequency DESC
  LIMIT p_limit;
$$;

GRANT EXECUTE ON FUNCTION public.get_top_tags_by_frequency TO authenticated;
