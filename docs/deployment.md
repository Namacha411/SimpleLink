# SimpleLink Deployment Guide

This guide covers deploying SimpleLink to production using Supabase CLI + Vercel.

## Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli/getting-started) installed
- Supabase Cloud account and project created at https://supabase.com
- Vercel account at https://vercel.com
- GitHub repository connected to Vercel

## Quick Start

```bash
# 1. Link to your Supabase Cloud project
supabase link --project-ref <your-project-ref>

# 2. Push all migrations to production
supabase db push

# 3. Deploy Edge Functions
supabase functions deploy hello

# Or use the deploy script:
./scripts/deploy.sh
```

## Architecture Overview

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

## Database Migrations

All schema is managed via `supabase/migrations/`. Migrations are applied in timestamp order.

| Migration | Contents |
|-----------|----------|
| `20260225000001_create_notes_table.sql` | notes table, pg_trgm, indexes, trigger, RLS |
| `20260225000002_create_storage_bucket.sql` | note-attachments bucket + 4 storage policies |
| `20260225000003_create_advanced_search.sql` | `search_notes_advanced()` RPC + GRANT |
| `20260225000004_create_tags_function.sql` | `get_recent_tags()` RPC + GRANT |
| `20260225000005_create_get_referencing_notes.sql` | `get_quoting_notes()` / `get_reply_notes()` RPC |
| `20260226000001_fix_advisor_warnings.sql` | search_path fix, RLS optimization, unused index removal |

### Applying migrations

```bash
# Push all pending migrations to production
supabase db push

# Reset local database and re-apply all migrations
supabase db reset
# Or use: ./docker/scripts/reset-local.sh
```

## Local Development

### ローカル環境の起動（Supabase CLI）

Docker Compose の代わりに `supabase start` でローカル Supabase スタックを起動できる。
データは完全にローカルに閉じており、本番DBには一切影響しない。

```bash
# ローカルスタック起動（初回は Docker イメージのダウンロードがある）
supabase start
```

起動後、以下のような接続情報が表示される:

```
API URL: http://127.0.0.1:54321
DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
Studio URL: http://127.0.0.1:54323
Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### フロントエンドをローカル環境に接続

```bash
cd frontend
cp ../.env.local.example .env.local
```

`.env.local` に `supabase start` で表示された値を設定:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase start で表示された Anon Key>
```

```bash
npm install
npm run dev
# → http://localhost:3000 でフロントエンドが起動
# → http://127.0.0.1:54323 でローカルの Supabase Studio が使える
```

### マイグレーションの適用

```bash
# ローカルDBをリセットして全マイグレーションを再適用
supabase db reset

# マイグレーションを追加した後も同様
supabase db reset
```

### ローカル環境の停止

```bash
supabase stop           # データを保持したまま停止
supabase stop --no-backup  # データも削除して停止（クリーンリセット）
```

### 本番環境との使い分け

| | ローカル (`supabase start`) | 本番 (Supabase Cloud) |
|---|---|---|
| フロントの URL | `http://127.0.0.1:54321` | `https://<ref>.supabase.co` |
| `.env.local` | ローカルの URL / Anon Key | 本番の URL / Anon Key |
| DB への影響 | なし（完全に独立） | あり |
| Studio | `http://127.0.0.1:54323` | Supabase Dashboard |
| スキーマ反映 | `supabase db reset` | `supabase db push` |

**切り替え方法**: `frontend/.env.local` の2変数を書き換えるだけ。
ローカル開発中は `.env.local` にローカルの値を入れ、本番確認したい場合は本番の値に変える。

---

## Environment Variables

### フロントエンド接続に必要な値の取得

**本番（Supabase Cloud）の場合:**

Supabase Dashboard → Settings → API から取得:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**ローカルの場合:**

`supabase start` 実行時に表示される `API URL` と `anon key` を使う。
または `supabase status` で再確認できる。

### frontend/.env.local の設定

```bash
cd frontend
cp ../.env.local.example .env.local
# エディタで以下の2変数を設定
```

```env
# 本番環境の場合
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ローカル環境の場合
# NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
# NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 動作確認チェックリスト

```bash
cd frontend && npm run dev
```

1. [x] http://localhost:3000 が開く
2. [x] サインアップ → メール確認（ローカルは不要）→ ログインできる
3. [x] ノートを作成・保存できる
4. [x] ファイルをアップロードできる
5. [x] ログアウト後に他ユーザーのノートが見えないことを確認（RLS）

ローカルでは Inbucket（メールサーバー）が `http://127.0.0.1:54324` で起動するため、
確認メールも手元で確認できる。

### Vercel へのデプロイ（本番公開）

Vercel Dashboard → Project Settings → Environment Variables に追加:

| Variable | Value | Environment |
|----------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<your-project-ref>.supabase.co` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` | Production, Preview, Development |

設定後に Vercel で再デプロイ（または main への push で自動デプロイ）。

## CI/CD

GitHub Actions workflows are configured in `.github/workflows/`:

- **`ci.yml`** (PR trigger): Runs `supabase db reset` to verify migration integrity + frontend lint
- **`deploy.yml`** (main push): Runs `supabase db push` + `supabase functions deploy`

### Required GitHub Secrets

| Secret | Description |
|--------|-------------|
| `SUPABASE_ACCESS_TOKEN` | From https://supabase.com/dashboard/account/tokens |
| `SUPABASE_PROJECT_REF` | Your project reference ID (e.g. `abcdefghijklmnop`) |
| `SUPABASE_DB_PASSWORD` | Your project database password |
| `CODECOV_TOKEN` | From https://app.codecov.io — required for coverage report uploads |

## Security Checklist

- [x] Row Level Security (RLS) enabled on all tables
- [x] Users can only access their own data
- [x] Storage policies restrict file access by user ID
- [x] Anon key is public (safe for client-side use)
- [ ] Service role key is NEVER exposed to the client
- [ ] Custom domain with SSL/TLS (optional but recommended)
- [ ] Rate limiting configured (consider Vercel WAF or Cloudflare)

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

## Backup Strategy

### Supabase Cloud

- **Automatic Backups**: Daily backups on Free tier, point-in-time recovery on Pro
- **Manual Backups**: Use Supabase Dashboard → Database → Backups
- **Download**: Export database via `pg_dump` or Dashboard

### Vercel

- **Git-based**: All deployments are versioned via Git
- **Rollback**: One-click rollback to previous deployment

## Cost Estimation

| Service | Free Tier | Paid Plan |
|---------|-----------|-----------|
| Supabase | $0/month (500MB DB, 1GB storage, 50K MAU) | Pro $25/month |
| Vercel | $0/month (100GB bandwidth) | Pro $20/month |

## Troubleshooting

### `supabase link` fails with "The system cannot find the file specified"

`supabase/.temp/` ディレクトリが存在しない場合に発生する。手動で作成してから再実行:

```bash
mkdir -p supabase/.temp
supabase link --project-ref <your-project-ref>
```

project-ref は Supabase Dashboard → Settings → General の "Reference ID"（20文字）。
`config.toml` の `[remotes.production]` の `project_id` もこの値に更新する:

```toml
[remotes.production]
project_id = "your-project-ref"  # Replace with your actual project reference ID
```

### `supabase db push` fails with `uuid_generate_v4() does not exist`

Supabase Cloud では `uuid-ossp` 拡張がデフォルト無効のため `uuid_generate_v4()` が使えない。
代わりに PostgreSQL 13+ 標準の `gen_random_uuid()` を使う（拡張不要）:

```sql
-- NG
id UUID PRIMARY KEY DEFAULT uuid_generate_v4()
-- OK
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
```

### Migration conflicts

```bash
# Check migration status
supabase migration list

# If remote is ahead, pull remote changes first
supabase db pull
```

### Authentication redirect fails

- Check Supabase Auth settings → Redirect URLs
- Ensure Site URL matches your production domain

### File upload fails

- Verify storage bucket exists and is public
- Check storage policies: `supabase db reset` in local, inspect via Dashboard in production
- Ensure file size is under 50MB limit

### RLS policies block queries

- Test with SQL Editor using user JWT token
- Verify `auth.uid()` returns correct user ID
- Check policy logic in Table Editor → Policies

## Rollback Plan

1. **Vercel**: Click "Rollback" in Deployments tab
2. **Database**: Supabase supports point-in-time recovery on Pro tier
3. **Local**: `./docker/scripts/reset-local.sh` re-applies all migrations cleanly

## Support

- **Supabase CLI docs**: https://supabase.com/docs/guides/cli
- **Supabase**: https://supabase.com/docs
- **Vercel**: https://vercel.com/docs
