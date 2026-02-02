-- SimpleLink Storage Policies for Supabase Cloud
-- Prerequisites: Create 'note-attachments' bucket (public) in Storage UI first
-- Then run this in Supabase Dashboard → SQL Editor

-- Drop existing policies to ensure clean state
DROP POLICY IF EXISTS "users_upload_own_attachments" ON storage.objects;
DROP POLICY IF EXISTS "anyone_view_attachments" ON storage.objects;
DROP POLICY IF EXISTS "users_delete_own_attachments" ON storage.objects;

-- Upload policy: Users can only upload files to their own folder (/<user_id>/...)
CREATE POLICY "users_upload_own_attachments" ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- View policy: Anyone (authenticated or anonymous) can view attachments
-- NOTE: Since the bucket is public, this allows sharing note attachments
CREATE POLICY "anyone_view_attachments" ON storage.objects FOR SELECT
USING (bucket_id = 'note-attachments');

-- Delete policy: Users can only delete their own attachments
CREATE POLICY "users_delete_own_attachments" ON storage.objects FOR DELETE
USING (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Update policy: Users can only update their own attachments
CREATE POLICY "users_update_own_attachments" ON storage.objects FOR UPDATE
USING (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
