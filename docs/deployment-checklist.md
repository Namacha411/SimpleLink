# SimpleLink Beta Deployment Checklist

Use this checklist to ensure a smooth deployment to production.

## Pre-Deployment (Local Testing)

### Development Environment

- [ ] Self-hosted Supabase is running (`docker compose up`)
- [ ] Frontend is running (`npm run dev` in frontend/)
- [ ] All tests pass (`npm test` in frontend/)
- [ ] No ESLint errors (`npm run lint` in frontend/)
- [ ] TypeScript compiles without errors (`npm run type-check`)

### Feature Testing

- [ ] User can sign up with email + password
- [ ] User can log in
- [ ] User can create a note
- [ ] User can edit a note
- [ ] User can delete a note (soft delete)
- [ ] User can upload attachments (images, files)
- [ ] User can search notes (full-text and fuzzy)
- [ ] Markdown rendering works correctly
- [ ] Timeline view displays notes properly
- [ ] RLS policies work (users can't see others' notes)

## Supabase Cloud Setup

### Project Creation

- [ ] Account created at https://supabase.com
- [ ] New project created
- [ ] Region selected: **Northeast Asia (Tokyo)** for best performance
- [ ] Strong database password generated and saved securely
- [ ] Project URL saved: `https://xxxxx.supabase.co`
- [ ] Anon key saved from Settings → API
- [ ] Service role key saved (keep secret!)

### Database Migration

- [ ] Opened SQL Editor in Supabase Dashboard
- [ ] Copied contents of `migration/01-schema.sql`
- [ ] Ran schema migration (no errors)
- [ ] Verified `notes` table exists in Table Editor
- [ ] Verified `title_extracted` column exists
- [ ] Verified indexes created (Database → Indexes)
- [ ] Verified RLS policies created (Table Editor → Policies)

### Storage Configuration

- [ ] Created `note-attachments` bucket in Storage
- [ ] Set bucket as **Public**
- [ ] Set file size limit (50MB recommended)
- [ ] Copied contents of `migration/02-storage-policies.sql`
- [ ] Ran storage policies migration
- [ ] Verified policies in Storage → note-attachments → Policies

### Authentication Configuration

- [ ] Enabled Email provider (enabled by default)
- [ ] Configured email templates (optional but recommended):
  - [ ] Confirm signup template
  - [ ] Reset password template
  - [ ] Change email template
- [ ] Set Site URL: `https://your-domain.vercel.app` (will update after Vercel deployment)
- [ ] Added redirect URLs:
  - [ ] `https://your-domain.vercel.app/**`
  - [ ] `https://*.vercel.app/**` (for preview deployments)
  - [ ] `http://localhost:3000/**` (for local development)

## Local Testing with Supabase Cloud

### Environment Setup

- [ ] Copied `.env.production.example` to `.env.local`
- [ ] Updated `NEXT_PUBLIC_SUPABASE_URL` with your project URL
- [ ] Updated `NEXT_PUBLIC_SUPABASE_ANON_KEY` with your anon key
- [ ] Verified `.env.local` is in `.gitignore`

### Testing

- [ ] Started frontend: `npm run dev`
- [ ] Opened http://localhost:3000
- [ ] Created a test account
- [ ] Verified email confirmation (check inbox)
- [ ] Logged in successfully
- [ ] Created a test note
- [ ] Uploaded a test file
- [ ] Verified note appears in Supabase Dashboard → Table Editor
- [ ] Verified file appears in Storage → note-attachments
- [ ] Tested RLS by creating a second account (can't see first user's notes)

## Vercel Deployment

### Repository Preparation

- [ ] All changes committed to Git
- [ ] Pushed to GitHub (`git push origin main`)
- [ ] Verified GitHub repository is up to date

### Vercel Setup

- [ ] Logged in to https://vercel.com
- [ ] Clicked "Add New..." → "Project"
- [ ] Imported GitHub repository
- [ ] Selected correct framework: **Next.js**
- [ ] Verified root directory: `./` (default)
- [ ] Verified build command (uses `vercel.json` config)

### Environment Variables

- [ ] In Vercel project settings → Environment Variables
- [ ] Added `NEXT_PUBLIC_SUPABASE_URL`:
  - [ ] Set for Production
  - [ ] Set for Preview
  - [ ] Set for Development
- [ ] Added `NEXT_PUBLIC_SUPABASE_ANON_KEY`:
  - [ ] Set for Production
  - [ ] Set for Preview
  - [ ] Set for Development
- [ ] Verified Service Role Key is NOT added (security)

### First Deployment

- [ ] Clicked "Deploy"
- [ ] Build succeeded (check build logs if failed)
- [ ] Deployment URL received: `https://xxxxx.vercel.app`
- [ ] Visited deployment URL
- [ ] Site loads without errors

## Post-Deployment Verification

### Supabase Auth Update

- [ ] Copied Vercel deployment URL
- [ ] Updated Supabase Auth settings:
  - [ ] Site URL: `https://your-project.vercel.app`
  - [ ] Added redirect URL: `https://your-project.vercel.app/**`
- [ ] Saved changes

### Production Testing

- [ ] **Sign Up**:
  - [ ] Created a new account on production
  - [ ] Received confirmation email
  - [ ] Clicked confirmation link
  - [ ] Redirected back to app

- [ ] **Sign In**:
  - [ ] Logged in successfully
  - [ ] Session persists on page reload

- [ ] **Notes**:
  - [ ] Created a note with markdown
  - [ ] Note saves successfully
  - [ ] Note appears in timeline
  - [ ] Edited the note
  - [ ] Changes saved
  - [ ] Deleted the note
  - [ ] Note marked as deleted

- [ ] **File Upload**:
  - [ ] Uploaded an image attachment
  - [ ] Image displays in note
  - [ ] Image loads from Supabase Storage
  - [ ] Uploaded a PDF file
  - [ ] File accessible via link

- [ ] **Search**:
  - [ ] Full-text search works
  - [ ] Tag search works (#tag)
  - [ ] Results are accurate

- [ ] **Security**:
  - [ ] Created second test account
  - [ ] User A cannot see User B's notes
  - [ ] User A cannot delete User B's files
  - [ ] RLS policies working correctly

### Mobile Testing

- [ ] Opened site on mobile device
- [ ] Responsive design works
- [ ] Can create notes on mobile
- [ ] Can upload photos on mobile
- [ ] Touch interactions work correctly

### Performance Check

- [ ] Run Lighthouse audit (Chrome DevTools)
  - [ ] Performance score > 90
  - [ ] Accessibility score > 90
  - [ ] Best Practices score > 90
  - [ ] SEO score > 90
- [ ] Check Core Web Vitals in Vercel Analytics
- [ ] Monitor initial page load time (< 2 seconds)

## Monitoring Setup

### Vercel

- [ ] Enabled Vercel Analytics (free)
- [ ] Set up deployment notifications (optional)
- [ ] Configured custom domain (optional)
- [ ] SSL/TLS certificate auto-provisioned

### Supabase

- [ ] Checked Database dashboard for slow queries
- [ ] Monitored Auth dashboard for signup rate
- [ ] Verified Storage usage
- [ ] Set up email notifications for issues (optional)

### External Monitoring (Optional)

- [ ] Set up UptimeRobot for uptime monitoring
- [ ] Configure Sentry for error tracking
- [ ] Add Google Analytics or similar (if needed)

## Documentation

- [ ] Updated README.md with deployment info
- [ ] Documented environment variables
- [ ] Created user guide (optional)
- [ ] Listed known issues in GitHub Issues

## Security Review

### Final Security Checks

- [ ] `.env` files are in `.gitignore`
- [ ] No secrets committed to Git
- [ ] Service Role Key is never exposed to client
- [ ] RLS enabled on all tables
- [ ] Storage policies restrict access properly
- [ ] HTTPS enabled (automatic with Vercel)
- [ ] Security headers configured (via `vercel.json`)
- [ ] CORS configured correctly in Supabase

### Recommended Additional Security

- [ ] Enable Vercel WAF (Pro plan)
- [ ] Set up rate limiting
- [ ] Configure Cloudflare (optional)
- [ ] Enable 2FA on Supabase account
- [ ] Enable 2FA on Vercel account
- [ ] Set up backup email for admin access

## Backup Verification

### Supabase

- [ ] Verified automatic daily backups enabled
- [ ] Tested manual backup download
- [ ] Documented backup retention policy

### Git

- [ ] All code pushed to GitHub
- [ ] GitHub repository is private (if needed)
- [ ] Protected main branch (require reviews)

## Post-Launch Tasks

### Week 1

- [ ] Monitor error logs daily
- [ ] Check user feedback
- [ ] Fix critical bugs immediately
- [ ] Monitor storage usage
- [ ] Monitor database size

### Month 1

- [ ] Review analytics data
- [ ] Optimize slow queries
- [ ] Address user-reported issues
- [ ] Consider feature improvements
- [ ] Review costs and usage

### Ongoing

- [ ] Keep dependencies updated (`npm audit`)
- [ ] Monitor Supabase status page
- [ ] Monitor Vercel status page
- [ ] Regular backups (manual exports)
- [ ] Security updates

## Known Issues to Address Post-Launch

- [ ] Issue #42: ESLint errors (non-blocking)
- [ ] Issue #28: Attachment update/delete functionality
- [ ] Issue #31: Timeline markdown rendering issues
- [ ] Issue #39: Browser console errors (low priority)
- [ ] Japanese full-text search (currently using English)
- [ ] Add global error boundary
- [ ] Increase component test coverage

## Rollback Plan

### If Critical Issues Found

1. **Immediate**: Revert deployment in Vercel (1 click)
2. **Data**: Export database from Supabase if needed
3. **Communication**: Notify users of maintenance
4. **Fix**: Resolve issues in development
5. **Redeploy**: Push fix and redeploy

### Emergency Contacts

- Supabase Support: https://supabase.com/support
- Vercel Support: https://vercel.com/support
- GitHub Issues: [Your repository]/issues

## Success Criteria

Deployment is successful when:

- [ ] All tests in "Production Testing" section pass
- [ ] No critical errors in logs
- [ ] Performance metrics are acceptable
- [ ] Security checks pass
- [ ] Monitoring is active
- [ ] Documentation is complete
- [ ] Users can sign up and use core features

## Sign-Off

- [ ] Deployment completed by: ________________
- [ ] Date: ________________
- [ ] Verified by: ________________
- [ ] Notes: ________________________________

---

**Congratulations on deploying SimpleLink to production!** 🎉

For ongoing support and documentation, see:
- [DEPLOYMENT.md](../DEPLOYMENT.md) - Deployment guide
- [docs/supabase-cloud-migration.md](./supabase-cloud-migration.md) - Migration details
- [README.md](../README.md) - General documentation
