# SimpleLink Migration Scripts

This folder contains SQL migration scripts for deploying SimpleLink to Supabase Cloud.

## Files

### 01-schema.sql
Database schema migration including:
- `notes` table with full schema
- RLS policies for user data isolation
- Indexes for performance (full-text search, fuzzy matching)
- Auto-update triggers
- PostgreSQL extensions (pg_trgm)

**Run this first** in Supabase Dashboard → SQL Editor.

### 02-storage-policies.sql
Storage bucket policies for file attachments:
- Upload policy (users can upload to their own folder)
- View policy (anyone can view public attachments)
- Delete policy (users can only delete their own files)
- Update policy (users can update their own files)

**Prerequisites**: Create `note-attachments` bucket (public) in Storage UI first.

## Usage

### Step 1: Create Supabase Project
1. Go to https://supabase.com
2. Create new project
3. Select **Northeast Asia (Tokyo)** region
4. Save Project URL and Anon Key

### Step 2: Run Schema Migration
1. Open Supabase Dashboard → SQL Editor
2. Create new query
3. Copy entire contents of `01-schema.sql`
4. Paste and click **Run**
5. Verify: "Success. No rows returned"

### Step 3: Create Storage Bucket
1. Go to Supabase Dashboard → Storage
2. Click **New bucket**
3. Name: `note-attachments`
4. Toggle **Public bucket** ON
5. Click **Create bucket**

### Step 4: Run Storage Policies
1. Open Supabase Dashboard → SQL Editor
2. Create new query
3. Copy entire contents of `02-storage-policies.sql`
4. Paste and click **Run**
5. Verify: "Success. No rows returned"

## Verification

### Check Database
```sql
-- Verify table exists
SELECT * FROM notes LIMIT 0;

-- Check RLS is enabled
SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'notes';
-- Should show rowsecurity = 't'

-- List policies
SELECT * FROM pg_policies WHERE tablename = 'notes';
-- Should show 4 policies
```

### Check Storage
```sql
-- Verify bucket exists
SELECT * FROM storage.buckets WHERE id = 'note-attachments';

-- List storage policies
SELECT * FROM pg_policies WHERE tablename = 'objects';
-- Should show policies for note-attachments bucket
```

## Troubleshooting

### "relation 'notes' already exists"
Safe to ignore - the script uses `CREATE TABLE IF NOT EXISTS`.

### "policy already exists"
The script drops existing policies before creating new ones.

### Storage policies fail
Ensure you created the `note-attachments` bucket first in the Storage UI.

### RLS blocks all queries
This is expected - RLS policies only allow access when authenticated as a user.
Test with the frontend application after deployment.

## What Gets Created

### Tables
- `notes` - User notes/memos with markdown support

### Indexes
- `idx_notes_user_created` - Fast queries by user and date
- `idx_notes_reply_to` - Thread/reply lookups
- `idx_notes_repost_of` - Repost tracking
- `idx_notes_deleted` - Soft delete queries
- `idx_notes_title_extracted` - Title searches
- `idx_notes_content_fts` - Full-text search
- `idx_notes_content_trgm` - Fuzzy/tag search

### Functions
- `update_updated_at()` - Auto-updates `updated_at` timestamp

### Triggers
- `notes_updated_at` - Calls `update_updated_at()` on UPDATE

### RLS Policies
- `users_select_own_notes` - Users can only see their own notes
- `users_insert_own_notes` - Users can only create notes for themselves
- `users_update_own_notes` - Users can only update their own notes
- `users_delete_own_notes` - Users can only delete their own notes

### Storage Policies
- `users_upload_own_attachments` - Upload to own folder only
- `anyone_view_attachments` - Public read access
- `users_delete_own_attachments` - Delete own files only
- `users_update_own_attachments` - Update own files only

## Next Steps

After running these migrations:

1. **Configure environment**: Copy `.env.production.example` to `.env.local`
2. **Add credentials**: Update with your Supabase URL and Anon Key
3. **Test locally**: Run `npm run dev` in frontend/
4. **Deploy to Vercel**: See [../DEPLOYMENT.md](../DEPLOYMENT.md)

## Support

For detailed deployment instructions, see:
- [../DEPLOYMENT.md](../DEPLOYMENT.md) - Main deployment guide
- [../docs/quick-deploy.md](../docs/quick-deploy.md) - Quick reference
- [../docs/supabase-cloud-migration.md](../docs/supabase-cloud-migration.md) - Step-by-step guide
- [../docs/troubleshooting.md](../docs/troubleshooting.md) - Common issues

## Safety Notes

- ✅ These scripts are **idempotent** - safe to run multiple times
- ✅ Uses `IF NOT EXISTS` to prevent conflicts
- ✅ Drops and recreates policies for clean state
- ✅ No data loss on re-run (only structure changes)
- ❌ Does NOT include seed data (production security)

For development seed data, see `../volumes/db/init/data.sql` (local Docker only).
