-- Storage Initialization Script
-- Executed automatically after Storage service is healthy (dev environment only)

-- note-attachments bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-attachments', 'note-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies to ensure clean state
DROP POLICY IF EXISTS "users_upload_own_attachments" ON storage.objects;
DROP POLICY IF EXISTS "anyone_view_attachments" ON storage.objects;
DROP POLICY IF EXISTS "users_delete_own_attachments" ON storage.objects;
-- Legacy policy names (cleanup)
DROP POLICY IF EXISTS "users_upload_own_images" ON storage.objects;
DROP POLICY IF EXISTS "anyone_view_images" ON storage.objects;
DROP POLICY IF EXISTS "users_delete_own_images" ON storage.objects;

-- Upload policy: users can only upload to their own folder
CREATE POLICY "users_upload_own_attachments" ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- View policy: anyone can view attachments
CREATE POLICY "anyone_view_attachments" ON storage.objects FOR SELECT
USING (bucket_id = 'note-attachments');

-- Delete policy: users can only delete their own attachments
CREATE POLICY "users_delete_own_attachments" ON storage.objects FOR DELETE
USING (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
