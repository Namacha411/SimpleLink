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
