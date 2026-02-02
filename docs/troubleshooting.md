# Deployment Troubleshooting Guide

Common issues and solutions when deploying SimpleLink to production.

## Table of Contents

- [Build and Deployment Issues](#build-and-deployment-issues)
- [Authentication Issues](#authentication-issues)
- [Database and RLS Issues](#database-and-rls-issues)
- [Storage Issues](#storage-issues)
- [Performance Issues](#performance-issues)
- [Environment Variables](#environment-variables)

---

## Build and Deployment Issues

### Issue: Vercel build fails with "Module not found"

**Symptoms**: Build fails with error like `Module not found: Can't resolve 'X'`

**Solution**:
```bash
# Ensure all dependencies are in package.json
cd frontend
npm install
npm run build  # Test build locally first

# If build works locally but fails on Vercel:
# 1. Check vercel.json has correct paths
# 2. Clear Vercel cache: Settings → Clear Cache → Redeploy
```

### Issue: vercel.json configuration not applied

**Symptoms**: Security headers missing or region not set to Tokyo

**Solution**:
1. Verify `vercel.json` is in the repository root
2. Commit and push the file to GitHub
3. Redeploy from Vercel dashboard
4. Check response headers: `curl -I https://your-app.vercel.app`

### Issue: Build succeeds but app shows blank page

**Symptoms**: Deployment successful but site shows white screen

**Solution**:
```bash
# Check browser console for errors (F12)
# Common causes:

# 1. Missing environment variables
# Go to Vercel → Settings → Environment Variables
# Verify both NEXT_PUBLIC_* variables are set

# 2. Incorrect Supabase URL
# Ensure URL starts with https:// and ends with .supabase.co

# 3. Build output directory incorrect
# Check vercel.json has: "outputDirectory": "frontend/.next"
```

---

## Authentication Issues

### Issue: "Invalid API key" or "Invalid JWT" errors

**Symptoms**: Can't sign up or log in, console shows JWT errors

**Solution**:
1. **Verify environment variables**:
   ```bash
   # In Vercel, check Settings → Environment Variables
   # Ensure you copied the ANON key, not the SERVICE_ROLE key
   ```

2. **Re-check Supabase credentials**:
   - Go to Supabase Dashboard → Settings → API
   - Copy "Project URL" exactly (including https://)
   - Copy "anon public" key (the shorter one)

3. **Redeploy Vercel**:
   - After updating env vars, click "Redeploy" in Vercel

### Issue: Redirect loop after sign in

**Symptoms**: After login, page keeps redirecting to `/auth/login`

**Solution**:
1. **Check Supabase redirect URLs**:
   ```
   Supabase Dashboard → Authentication → URL Configuration

   Site URL: https://your-app.vercel.app

   Redirect URLs (add all):
   - https://your-app.vercel.app/**
   - https://*.vercel.app/**
   ```

2. **Ensure cookies are enabled**:
   - Check browser privacy settings
   - Test in incognito mode

### Issue: Email confirmation link doesn't work

**Symptoms**: Click confirmation email link, shows error or redirects to wrong site

**Solution**:
1. **Update email templates**:
   ```
   Supabase Dashboard → Authentication → Email Templates

   For "Confirm signup" template, ensure:
   {{ .ConfirmationURL }} points to your production domain
   ```

2. **Check Site URL is correct**:
   ```
   Supabase Dashboard → Authentication → URL Configuration
   Site URL: https://your-app.vercel.app
   ```

### Issue: Can't sign up - "Email rate limit exceeded"

**Symptoms**: Error when trying to create account

**Solution**:
- Supabase Free tier limits: 4 emails per hour
- Wait 1 hour or upgrade to Pro plan
- For testing, use different email addresses

---

## Database and RLS Issues

### Issue: "new row violates row-level security policy"

**Symptoms**: Can't create notes, error about RLS policy violation

**Solution**:
1. **Verify RLS policies are created**:
   ```sql
   -- Run in Supabase SQL Editor to check:
   SELECT * FROM pg_policies WHERE tablename = 'notes';

   -- Should return 4 policies:
   -- users_select_own_notes
   -- users_insert_own_notes
   -- users_update_own_notes
   -- users_delete_own_notes
   ```

2. **Re-run migration if policies missing**:
   ```sql
   -- Copy contents of migration/01-schema.sql
   -- Paste and run in SQL Editor
   ```

3. **Check user is authenticated**:
   ```typescript
   // Add debug logging in your app:
   const { data: { user } } = await supabase.auth.getUser()
   console.log('Current user:', user) // Should not be null
   ```

### Issue: Can see other users' notes

**Symptoms**: RLS not working, seeing data from other accounts

**Solution**:
1. **Verify RLS is enabled**:
   ```sql
   -- Run in SQL Editor:
   SELECT tablename, rowsecurity
   FROM pg_tables
   WHERE tablename = 'notes';

   -- rowsecurity should be 't' (true)
   ```

2. **Enable RLS if disabled**:
   ```sql
   ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
   ```

3. **Test policy logic**:
   ```sql
   -- In SQL Editor, test with your user ID:
   SELECT * FROM notes WHERE auth.uid() = user_id;
   ```

### Issue: Search returns no results

**Symptoms**: Full-text search doesn't find notes

**Solution**:
1. **Check indexes exist**:
   ```sql
   SELECT indexname FROM pg_indexes WHERE tablename = 'notes';

   -- Should include:
   -- idx_notes_content_fts
   -- idx_notes_content_trgm
   ```

2. **Re-run schema migration**:
   - Run `migration/01-schema.sql` again
   - This is safe (uses IF NOT EXISTS)

3. **Check search query syntax**:
   ```typescript
   // For full-text search:
   .textSearch('content', 'search term')

   // For fuzzy search (tags):
   .ilike('content', '%#tag%')
   ```

---

## Storage Issues

### Issue: File upload fails - "new row violates row-level security policy for table 'objects'"

**Symptoms**: Can't upload files to storage

**Solution**:
1. **Verify storage policies exist**:
   ```sql
   -- Run in SQL Editor:
   SELECT * FROM pg_policies WHERE tablename = 'objects';

   -- Should show policies for note-attachments bucket
   ```

2. **Re-run storage migration**:
   ```sql
   -- Copy contents of migration/02-storage-policies.sql
   -- Paste and run in SQL Editor
   ```

3. **Check bucket is public**:
   ```
   Supabase Dashboard → Storage → note-attachments
   Settings → Public bucket should be ON
   ```

### Issue: Uploaded files return 404

**Symptoms**: File uploads succeed but images don't display

**Solution**:
1. **Check file path format**:
   ```typescript
   // Correct format: /<user_id>/<filename>
   const filePath = `${userId}/${file.name}`

   // Storage policies expect user_id as first folder
   ```

2. **Verify bucket is public**:
   - Go to Storage → note-attachments
   - Toggle "Public bucket" ON
   - Save changes

3. **Check URL generation**:
   ```typescript
   // Get public URL:
   const { data } = supabase.storage
     .from('note-attachments')
     .getPublicUrl(filePath)

   console.log('File URL:', data.publicUrl)
   ```

### Issue: Can't delete uploaded files

**Symptoms**: Delete operation fails silently or with permission error

**Solution**:
1. **Ensure delete policy exists**:
   ```sql
   -- Check in SQL Editor:
   SELECT * FROM pg_policies
   WHERE tablename = 'objects'
   AND policyname = 'users_delete_own_attachments';
   ```

2. **Verify file path matches user ID**:
   ```typescript
   // Can only delete files in your folder:
   const filePath = `${userId}/${filename}` // Must match auth.uid()
   ```

3. **Check authentication**:
   ```typescript
   const { data: { user } } = await supabase.auth.getUser()
   if (!user) {
     // User must be logged in to delete
   }
   ```

---

## Performance Issues

### Issue: Slow page load times

**Symptoms**: App takes >5 seconds to load

**Solution**:
1. **Check Vercel region**:
   - Verify `vercel.json` has `"regions": ["nrt1"]` (Tokyo)
   - Redeploy if changed

2. **Check Supabase region**:
   - Should be "Northeast Asia (Tokyo)"
   - Can't change after creation (need new project)

3. **Enable caching**:
   ```typescript
   // Add revalidation to data fetching:
   export const revalidate = 60 // Cache for 60 seconds
   ```

4. **Run Lighthouse audit**:
   ```bash
   # In Chrome DevTools:
   # 1. Open DevTools (F12)
   # 2. Go to Lighthouse tab
   # 3. Click "Generate report"
   # 4. Review Performance score and suggestions
   ```

### Issue: Database queries are slow

**Symptoms**: Loading notes takes >2 seconds

**Solution**:
1. **Check query performance**:
   ```
   Supabase Dashboard → Database → Query Performance
   Look for slow queries
   ```

2. **Verify indexes are used**:
   ```sql
   EXPLAIN ANALYZE
   SELECT * FROM notes
   WHERE user_id = '<your-user-id>'
   ORDER BY created_at DESC;

   -- Should use idx_notes_user_created
   ```

3. **Optimize queries**:
   ```typescript
   // Limit results:
   .select('*')
   .limit(50)

   // Use proper indexes:
   .order('created_at', { ascending: false })
   ```

---

## Environment Variables

### Issue: "process.env.NEXT_PUBLIC_SUPABASE_URL is undefined"

**Symptoms**: Console error about undefined environment variables

**Solution**:
1. **Check variable names**:
   ```env
   # Must start with NEXT_PUBLIC_ for client-side access:
   NEXT_PUBLIC_SUPABASE_URL=...     ✅ Correct
   SUPABASE_URL=...                 ❌ Wrong
   ```

2. **Verify in Vercel**:
   ```
   Settings → Environment Variables
   Both variables should exist for Production, Preview, Development
   ```

3. **Redeploy after adding variables**:
   - Environment changes don't apply to existing deployments
   - Click "Redeploy" in Deployments tab

### Issue: Environment variables work locally but not on Vercel

**Symptoms**: `.env.local` works but production fails

**Solution**:
1. **Don't commit .env.local**:
   - It should be in `.gitignore`
   - Only `.env.production.example` should be committed

2. **Set in Vercel UI**:
   - Go to Project Settings → Environment Variables
   - Manually add each variable
   - Set for all environments (Production, Preview, Development)

3. **Check for typos**:
   - Variable names are case-sensitive
   - No spaces around `=` in values
   - No quotes needed around values in Vercel UI

---

## Getting More Help

### Enable Debug Mode

Add to `.env.local`:
```env
NEXT_PUBLIC_DEBUG=true
```

This enables additional console logging.

### Check Logs

**Vercel logs**:
```
Vercel Dashboard → Deployments → [Your deployment] → Logs
```

**Supabase logs**:
```
Supabase Dashboard → Logs Explorer
Filter by time range and severity
```

**Browser console**:
```
F12 → Console tab
Look for red errors
```

### Useful SQL Queries

Check table structure:
```sql
\d notes
```

Check RLS policies:
```sql
SELECT * FROM pg_policies WHERE tablename = 'notes';
```

Check storage policies:
```sql
SELECT * FROM pg_policies WHERE tablename = 'objects';
```

Test authentication:
```sql
SELECT auth.uid(); -- Should return your user ID when authenticated
```

### Contact Support

- **Supabase**: https://supabase.com/support
- **Vercel**: https://vercel.com/support
- **GitHub Issues**: [Your repository]/issues

### Useful Resources

- [Supabase Docs - Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Docs - Storage](https://supabase.com/docs/guides/storage)
- [Vercel Docs - Environment Variables](https://vercel.com/docs/environment-variables)
- [Next.js Docs - Environment Variables](https://nextjs.org/docs/app/building-your-application/configuring/environment-variables)

---

**Still having issues?** Check [deployment-checklist.md](./deployment-checklist.md) to ensure all steps were completed correctly.
