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
