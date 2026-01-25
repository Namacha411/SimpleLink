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
