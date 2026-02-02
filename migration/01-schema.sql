-- SimpleLink Database Schema Migration for Supabase Cloud
-- Run this in Supabase Dashboard → SQL Editor

-- Notes table (unified for both notes and memos)
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  content TEXT NOT NULL,
  reply_to_id UUID REFERENCES notes(id) ON DELETE SET NULL,
  repost_of_id UUID REFERENCES notes(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Title extraction (for search and sorting)
ALTER TABLE notes
ADD COLUMN IF NOT EXISTS title_extracted TEXT
GENERATED ALWAYS AS (
  CASE
    WHEN content ~ '^#\s+.+' THEN
      SUBSTRING(content FROM '^#\s+(.+)')
    ELSE NULL
  END
) STORED;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_notes_user_created ON notes(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_reply_to ON notes(reply_to_id) WHERE reply_to_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notes_repost_of ON notes(repost_of_id) WHERE repost_of_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notes_deleted ON notes(deleted_at) WHERE deleted_at IS NOT NULL;

-- Title search index
CREATE INDEX IF NOT EXISTS idx_notes_title_extracted
  ON notes(title_extracted)
  WHERE title_extracted IS NOT NULL;

-- Full-text search index
-- NOTE: Using 'english' for now. For Japanese, consider using pg_bigm or other solutions
CREATE INDEX IF NOT EXISTS idx_notes_content_fts
  ON notes USING GIN(to_tsvector('english', content));

-- Fuzzy search index (also supports tag search)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_notes_content_trgm
  ON notes USING GIN(content gin_trgm_ops);

-- Auto-update updated_at trigger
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

-- Enable Row Level Security
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "users_select_own_notes" ON notes;
DROP POLICY IF EXISTS "users_insert_own_notes" ON notes;
DROP POLICY IF EXISTS "users_update_own_notes" ON notes;
DROP POLICY IF EXISTS "users_delete_own_notes" ON notes;

-- SELECT policy: Users can only see their own notes
CREATE POLICY "users_select_own_notes"
  ON notes FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT policy: Users can only create notes for themselves
CREATE POLICY "users_insert_own_notes"
  ON notes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE policy: Users can only update their own notes
CREATE POLICY "users_update_own_notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);

-- DELETE policy: Users can only delete their own notes
CREATE POLICY "users_delete_own_notes"
  ON notes FOR DELETE
  USING (auth.uid() = user_id);
