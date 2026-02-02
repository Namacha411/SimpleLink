# SimpleLink Deployment Guide

This guide covers deploying SimpleLink to production using Supabase Cloud + Vercel.

## Quick Start

### Prerequisites

- [ ] GitHub account with repository access
- [ ] Supabase Cloud account (free tier available at https://supabase.com)
- [ ] Vercel account (free tier available at https://vercel.com)

### Deployment Steps

1. **Set up Supabase Cloud** (15-20 minutes)
   - Create project and obtain credentials
   - Migrate database schema
   - Configure storage bucket

2. **Deploy to Vercel** (5-10 minutes)
   - Connect GitHub repository
   - Configure environment variables
   - Deploy

3. **Verify & Test** (10-15 minutes)
   - Test authentication flow
   - Verify RLS policies
   - Test file uploads

**Total estimated time: 30-45 minutes**

## Detailed Instructions

See [docs/supabase-cloud-migration.md](./docs/supabase-cloud-migration.md) for complete step-by-step instructions.

## Architecture Overview

### Production Stack

```
┌─────────────────┐
│   End Users     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│     Vercel      │  ← Next.js Frontend (Static + SSR)
│   (Frontend)    │  ← CDN, Edge Functions
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Supabase Cloud  │  ← PostgreSQL Database
│   (Backend)     │  ← Authentication (GoTrue)
                   │  ← Storage (S3-compatible)
                   │  ← Realtime (WebSocket)
└─────────────────┘
```

### Key Features

- **Frontend**: Next.js 15 with App Router (deployed to Vercel)
- **Backend**: Supabase Cloud (fully managed)
- **Database**: PostgreSQL 15 with Row Level Security (RLS)
- **Authentication**: Email + Password (magic links available)
- **Storage**: Public bucket for note attachments
- **Search**: Full-text search + fuzzy matching (pg_trgm)

## Environment Variables

### Required for Production

Copy `.env.production.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Get these values from: Supabase Dashboard → Settings → API

### Vercel Configuration

Set the same environment variables in Vercel:
1. Go to Project Settings → Environment Variables
2. Add both variables for Production, Preview, and Development
3. Redeploy to apply changes

## Security Checklist

- [x] Row Level Security (RLS) enabled on all tables
- [x] Users can only access their own data
- [x] Storage policies restrict file access by user ID
- [x] Anon key is public (safe for client-side use)
- [ ] Service role key is NEVER exposed to the client
- [ ] Custom domain with SSL/TLS (optional but recommended)
- [ ] Rate limiting configured (consider Vercel WAF or Cloudflare)

## Database Schema

### Tables

- **notes**: Stores all user notes/memos with markdown content
  - Supports replies (threaded discussions)
  - Supports reposts (sharing)
  - Soft deletes with `deleted_at` timestamp
  - Full-text search on content
  - Auto-extracted titles from markdown headers

### Storage Buckets

- **note-attachments**: Public bucket for file attachments
  - Users can upload to their own folder (`/<user_id>/...`)
  - Anyone can view (public bucket)
  - Users can only delete their own files

## Monitoring & Maintenance

### Supabase Dashboard

- **Database**: Monitor query performance, table sizes
- **Auth**: Track user signups, active sessions
- **Storage**: Monitor storage usage, bandwidth
- **Logs**: View real-time logs for debugging

### Vercel Dashboard

- **Deployments**: Track build status, rollback if needed
- **Analytics**: Monitor traffic, performance metrics
- **Logs**: View function logs, edge function errors

### Recommended Monitoring Tools

- **Uptime**: UptimeRobot, Pingdom (free tiers available)
- **Errors**: Sentry for frontend error tracking
- **Performance**: Vercel Analytics (built-in)

## Backup Strategy

### Supabase Cloud

- **Automatic Backups**: Daily backups on Free tier, point-in-time recovery on Pro
- **Manual Backups**: Use Supabase Dashboard → Database → Backups
- **Download**: Export database via SQL Editor or pg_dump

### Vercel

- **Git-based**: All deployments are versioned via Git
- **Rollback**: One-click rollback to previous deployment
- **Branches**: Preview deployments for all branches

## Cost Estimation

### Free Tier Limits

| Service | Free Tier | Limits |
|---------|-----------|--------|
| Supabase | $0/month | 500MB DB, 1GB storage, 50K MAU |
| Vercel | $0/month | 100GB bandwidth, unlimited deployments |

### Paid Plans (if needed)

| Service | Plan | Cost | Upgrades |
|---------|------|------|----------|
| Supabase | Pro | $25/month | 8GB DB, 100GB storage, daily backups |
| Vercel | Pro | $20/month | 1TB bandwidth, advanced analytics |

**Estimated cost for beta**: $0-45/month depending on usage.

## Scaling Considerations

### When to Upgrade

- **Supabase**: Upgrade when you exceed 500MB database or 1GB storage
- **Vercel**: Upgrade when you exceed 100GB monthly bandwidth

### Performance Optimization

- [ ] Enable Vercel Edge Cache for static assets
- [ ] Use Vercel Image Optimization for uploaded images
- [ ] Configure CDN for storage bucket (Supabase Pro)
- [ ] Add database indexes for slow queries
- [ ] Enable connection pooling (Supabase Supavisor)

## Troubleshooting

### Common Issues

1. **Authentication redirect fails**
   - Check Supabase Auth settings → Redirect URLs
   - Ensure Site URL matches your production domain

2. **File upload fails**
   - Verify storage bucket exists and is public
   - Check storage policies in Supabase Dashboard
   - Ensure file size is under limit (default: 50MB)

3. **RLS policies block queries**
   - Test with SQL Editor using user JWT token
   - Verify `auth.uid()` returns correct user ID
   - Check policy logic in Table Editor → Policies

4. **Environment variables not working**
   - Verify variables are set in Vercel
   - Ensure variables start with `NEXT_PUBLIC_` for client-side
   - Redeploy after changing environment variables

### Debug Mode

Enable debug logging in local development:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_DEBUG=true
```

## Rollback Plan

### If Deployment Fails

1. **Vercel**: Click "Rollback" in Deployments tab
2. **Supabase**: No rollback needed (data persists)
3. **Local**: Keep Docker Compose setup for local development

### Return to Self-Hosted

1. Restore `.env` from `.env.example`
2. Run `docker compose up -d`
3. Note: Local database will be empty (restore from backup if needed)

## Next Steps After Deployment

1. [ ] Configure custom domain in Vercel
2. [ ] Set up monitoring and alerts
3. [ ] Enable Vercel Analytics
4. [ ] Configure SMTP for production emails (optional)
5. [ ] Review and fix remaining issues:
   - [ ] Issue #42: ESLint errors
   - [ ] Issue #28: File update/delete functionality
   - [ ] Issue #31: Markdown rendering in timeline
6. [ ] Add Japanese full-text search support (pg_bigm)
7. [ ] Set up CI/CD for automated testing
8. [ ] Create user documentation

## Support

- **Supabase**: https://supabase.com/docs
- **Vercel**: https://vercel.com/docs
- **SimpleLink**: Check GitHub Issues for known problems

## License

[Your License Here]
