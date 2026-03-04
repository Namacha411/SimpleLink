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
