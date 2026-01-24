-- SimpleLink Database Schema
-- ノート（メモも含む統合テーブル）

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

-- 閲覧権限（自分の削除されていないノートのみ）
CREATE POLICY "users_select_own_notes"
  ON notes FOR SELECT
  USING (
    auth.uid() = user_id AND
    deleted_at IS NULL
  );

-- 作成権限
CREATE POLICY "users_insert_own_notes"
  ON notes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 更新権限
CREATE POLICY "users_update_own_notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);

-- 削除権限（論理削除用）
CREATE POLICY "users_delete_own_notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);
  
-- 添付ファイル用バケット作成
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-attachments', 'note-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- 既存のストレージポリシーを削除
DROP POLICY IF EXISTS "users_upload_own_attachments" ON storage.objects;
DROP POLICY IF EXISTS "anyone_view_attachments" ON storage.objects;
DROP POLICY IF EXISTS "users_delete_own_attachments" ON storage.objects;
-- 旧ポリシーも削除
DROP POLICY IF EXISTS "users_upload_own_images" ON storage.objects;
DROP POLICY IF EXISTS "anyone_view_images" ON storage.objects;
DROP POLICY IF EXISTS "users_delete_own_images" ON storage.objects;

-- アップロード権限（自分のフォルダのみ）
CREATE POLICY "users_upload_own_attachments"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'note-attachments' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- 閲覧権限（すべての添付ファイル）
CREATE POLICY "anyone_view_attachments"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'note-attachments');

-- 削除権限（自分の添付ファイルのみ）
CREATE POLICY "users_delete_own_attachments"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'note-attachments' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
