# Quick Deploy Guide

Fastest path to deploying SimpleLink to production. For detailed instructions, see [supabase-cloud-migration.md](./supabase-cloud-migration.md).

## 1. Supabase Cloud (15 minutes)

### Create Project
```
1. Go to: https://supabase.com
2. Click: New Project
3. Select: Region = Northeast Asia (Tokyo)
4. Save: Project URL + Anon Key
```

### Run Migrations
```
1. Open: SQL Editor in Supabase Dashboard
2. Copy/Paste: migration/01-schema.sql
3. Click: Run
4. Copy/Paste: migration/02-storage-policies.sql
5. Click: Run
```

### Create Storage Bucket
```
1. Go to: Storage in Supabase Dashboard
2. Click: New bucket
3. Name: note-attachments
4. Toggle: Public bucket = ON
5. Click: Create
```

### Configure Auth
```
1. Go to: Authentication → URL Configuration
2. Set Site URL: https://your-app.vercel.app
3. Add Redirect URLs:
   - https://your-app.vercel.app/**
   - https://*.vercel.app/**
   - http://localhost:3000/**
```

## 2. Local Testing (5 minutes)

```bash
# Create environment file
cp .env.production.example .env.local

# Edit .env.local with your Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Install and run
cd frontend
npm install
npm run dev

# Test at http://localhost:3000
```

## 3. Vercel Deploy (5 minutes)

### Connect Repository
```
1. Go to: https://vercel.com
2. Click: Add New... → Project
3. Import: Your GitHub repository
4. Framework: Next.js (auto-detected)
```

### Set Environment Variables
```
Add in Vercel → Settings → Environment Variables:

NEXT_PUBLIC_SUPABASE_URL = https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Apply to: Production, Preview, Development
```

### Deploy
```
1. Click: Deploy
2. Wait: 2-5 minutes
3. Visit: https://your-app.vercel.app
```

## 4. Verify (5 minutes)

```
Test on production:
1. Sign up with new account
2. Create a note
3. Upload an attachment
4. Search for notes
5. Delete the test note
```

## Done! 🎉

Your app is now live at `https://your-app.vercel.app`

### Next Steps

- [ ] Configure custom domain (optional)
- [ ] Set up monitoring
- [ ] Fix remaining issues (#42, #28, #31)

### Need Help?

- Full guide: [supabase-cloud-migration.md](./supabase-cloud-migration.md)
- Checklist: [deployment-checklist.md](./deployment-checklist.md)
- Issues: Check GitHub Issues

### Rollback

If something goes wrong:
1. Click "Rollback" in Vercel Deployments
2. Data in Supabase is safe
3. Fix issues in development
4. Redeploy when ready
