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
