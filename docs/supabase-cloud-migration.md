# Supabase Cloud Migration Guide

This guide provides step-by-step instructions for migrating the SimpleLink application from self-hosted Supabase to Supabase Cloud + Vercel.

## Prerequisites

- [ ] Supabase Cloud account created
- [ ] GitHub repository access
- [ ] Vercel account (can sign up with GitHub)

## Step 1: Create Supabase Cloud Project

1. Go to https://supabase.com and sign in
2. Click "New Project"
3. Configure the project:
   - **Organization**: Select or create one
   - **Name**: SimpleLink (or your preferred name)
   - **Database Password**: Generate a strong password (save it securely)
   - **Region**: Northeast Asia (Tokyo) - recommended for Japanese users
   - **Pricing Plan**: Free tier is sufficient for beta testing
4. Wait for the project to be created (2-3 minutes)
5. Save the following from Project Settings → API:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon (public) key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - **Service role key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (keep this secret!)

## Step 2: Migrate Database Schema

### 2.1 Run the Schema Migration SQL

1. In Supabase Dashboard, go to **SQL Editor**
2. Create a new query
3. Copy and paste the contents of `migration/01-schema.sql`
4. Click **Run** to execute
5. Verify success - you should see "Success. No rows returned"

### 2.2 Verify Tables

Go to **Table Editor** and confirm:
- `notes` table exists
- Column `title_extracted` is present
- Indexes are created (check in Database → Indexes)

## Step 3: Configure Storage

### 3.1 Create Storage Bucket

1. In Supabase Dashboard, go to **Storage**
2. Click "New bucket"
3. Configure:
   - **Name**: `note-attachments`
   - **Public bucket**: Toggle ON
   - **File size limit**: 50MB (recommended)
   - **Allowed MIME types**: Leave empty for now (can restrict later)
4. Click "Create bucket"

### 3.2 Set Storage Policies

1. Click on the `note-attachments` bucket
2. Go to **Policies** tab
3. Click "New policy"
4. Run the SQL from `migration/02-storage-policies.sql` via SQL Editor

Alternative: Use the policy builder in the UI:
- **INSERT policy**: "users_upload_own_attachments"
  - Target roles: `authenticated`
  - USING expression: `bucket_id = 'note-attachments' AND auth.uid()::text = (storage.foldername(name))[1]`

- **SELECT policy**: "anyone_view_attachments"
  - Target roles: `authenticated`, `anon`
  - USING expression: `bucket_id = 'note-attachments'`

- **DELETE policy**: "users_delete_own_attachments"
  - Target roles: `authenticated`
  - USING expression: `bucket_id = 'note-attachments' AND auth.uid()::text = (storage.foldername(name))[1]`

## Step 4: Configure Frontend Environment

### 4.1 Create Local Environment File

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Replace with your actual values from Step 1.

### 4.2 Test Local Development

```bash
npm install
npm run dev
```

Visit http://localhost:3000 and test:
- [ ] Sign up with a new account
- [ ] Create a note
- [ ] Upload an attachment
- [ ] Edit and delete notes

## Step 5: Deploy to Vercel

### 5.1 Push Latest Changes to GitHub

```bash
git add .
git commit -m "feat: prepare for Supabase Cloud deployment"
git push origin main
```

### 5.2 Connect Vercel

1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "Add New..." → "Project"
4. Import your GitHub repository
5. Configure the project:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)

### 5.3 Configure Environment Variables

In Vercel project settings → Environment Variables, add:

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your anon key | Production, Preview, Development |

### 5.4 Deploy

1. Click "Deploy"
2. Wait for the build to complete (2-5 minutes)
3. Visit your deployment URL (e.g., `https://your-project.vercel.app`)

## Step 6: Configure Authentication Redirect URLs

### 6.1 Update Supabase Auth Settings

1. In Supabase Dashboard, go to **Authentication** → **URL Configuration**
2. Add your Vercel URLs:
   - **Site URL**: `https://your-project.vercel.app`
   - **Redirect URLs**: Add all of:
     - `https://your-project.vercel.app/**`
     - `https://*.vercel.app/**` (for preview deployments)
     - `http://localhost:3000/**` (for local development)

### 6.2 Configure Email Templates (Optional)

1. Go to **Authentication** → **Email Templates**
2. Customize the email templates:
   - Confirm signup
   - Reset password
   - Change email address

Update the redirect URLs in templates to point to your production domain.

## Step 7: Production Verification

Test the following on your production deployment:

- [ ] **Sign Up**: Create a new account and verify email
- [ ] **Sign In**: Log in with the new account
- [ ] **Create Note**: Create a note with markdown content
- [ ] **Upload File**: Attach an image or file to a note
- [ ] **Search**: Test full-text search functionality
- [ ] **Edit/Delete**: Modify and delete notes
- [ ] **RLS**: Verify users can only see their own notes (test with 2 accounts)
- [ ] **Responsive**: Check on mobile devices

## Step 8: Set Up Custom Domain (Optional)

### 8.1 Configure Vercel Domain

1. In Vercel project → Settings → Domains
2. Add your custom domain (e.g., `simplelink.example.com`)
3. Follow DNS configuration instructions
4. Wait for SSL certificate provisioning (automatic)

### 8.2 Update Supabase Auth URLs

Update the Site URL and Redirect URLs in Supabase to use your custom domain.

## Troubleshooting

### Issue: "Invalid API key" error

**Solution**: Verify environment variables in Vercel match your Supabase project credentials.

### Issue: Authentication redirect fails

**Solution**: Check that all redirect URLs are properly configured in Supabase Authentication settings.

### Issue: File upload fails

**Solution**:
1. Verify storage bucket exists and is public
2. Check storage policies are correctly configured
3. Ensure file size is under the bucket limit

### Issue: RLS policies blocking queries

**Solution**:
1. Test queries in SQL Editor with the user's JWT token
2. Verify `auth.uid()` returns the correct user ID
3. Check policy logic in Table Editor → Policies

## Rollback Plan

If you need to roll back to self-hosted:

1. Keep your Docker Compose setup intact
2. Restore the `.env` file from `.env.example`
3. Run `docker compose up -d`
4. The local database will be empty (restore from backup if needed)

## Next Steps

After successful deployment:

1. [ ] Set up monitoring (Vercel Analytics, Sentry)
2. [ ] Configure database backups (Supabase automatic backups are daily on Free tier)
3. [ ] Set up custom domain and SSL
4. [ ] Add rate limiting (consider Vercel WAF or Cloudflare)
5. [ ] Review and fix remaining issues (#42, #28, #31)

## Cost Estimation

**Free Tier Limits:**
- Supabase: 500MB database, 1GB file storage, 50,000 monthly active users
- Vercel: 100GB bandwidth, unlimited deployments

**Paid Plans (if needed):**
- Supabase Pro: $25/month (8GB database, 100GB storage)
- Vercel Pro: $20/month (1TB bandwidth, advanced features)

Total estimated cost for beta: **$0-45/month** depending on usage.
