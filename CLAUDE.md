# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a self-hosted Supabase Docker Compose setup that provides a complete stack with all Supabase services. It runs 13 different services including Studio (dashboard), Kong (API gateway), Auth (GoTrue), PostgREST, Realtime, Storage, PostgreSQL, Edge Runtime (Deno), and more.

The Supabase Docker Compose template files live under `docker/`. Run all `docker compose` commands from that directory.

## Essential Commands

### Starting and Stopping Services

```bash
# Start all services
cd docker && docker compose up

# Start with development helpers (includes mail server and Studio dev mode)
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up

# Stop services
cd docker && docker compose down

# Destroy all containers and volumes
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans

# Full reset (containers, volumes, and .env)
cd docker && ./reset.sh

# Full reset without confirmation prompts
cd docker && ./reset.sh -y
```

### Updates

```bash
# Pull latest images
cd docker && docker compose pull

# After pulling, recreate containers
cd docker && docker compose down && docker compose up -d
```

### Utility Scripts

```bash
# Generate new JWT secrets, keys, and passwords
./docker/scripts/generate-keys.sh

# Update database passwords
./docker/scripts/db-passwd.sh
```

### Supabase CLI Commands

```bash
# Local development with Supabase CLI
supabase start          # Start local Supabase stack
supabase stop           # Stop local Supabase stack
supabase db reset       # Drop and re-apply all migrations (also: ./docker/scripts/reset-local.sh)
supabase db diff        # Show schema diff between local and remote
supabase migration list # List migrations and their status

# Production deployment
supabase link --project-ref <project-ref>  # Link to Supabase Cloud project
supabase db push        # Apply pending migrations to production
supabase functions deploy hello            # Deploy Edge Functions

# Or use the deploy script:
node scripts/deploy.js

# Regenerate docker/volumes/db/init/data.sql from migrations (for Docker Compose sync)
./docker/scripts/generate-init-sql.sh
```

## Architecture

### Service Communication Flow

1. **Kong (port 8000/8443)** - API Gateway that routes all external requests to internal services
   - Configured via `docker/volumes/api/kong.yml` with JWT-based authentication
   - Routes are defined with ACLs for `anon` and `service_role` users
   - Environment variables are interpolated at startup via bash entrypoint

2. **Studio (port 3000 internally)** - Dashboard for managing the Supabase project
   - Communicates with `meta` service for PostgreSQL management
   - Communicates with Kong for all API operations
   - Uses `LOGFLARE_*` tokens for analytics integration

3. **Auth (GoTrue, port 9999)** - JWT-based authentication
   - Direct PostgreSQL connection using `supabase_auth_admin` role
   - SMTP configuration for email auth
   - Supports hooks via `GOTRUE_HOOK_*` environment variables

4. **PostgREST (rest service)** - Auto-generates REST API from PostgreSQL schema
   - Connects as `authenticator` role
   - Exposes schemas defined in `PGRST_DB_SCHEMAS` (default: public, storage, graphql_public)
   - JWT validation using `PGRST_JWT_SECRET`

5. **Realtime (port 4000)** - Elixir service for database change broadcasting
   - Listens to PostgreSQL logical replication
   - WebSocket connections for real-time subscriptions
   - Container name includes tenant id: `realtime-dev.supabase-realtime`

6. **Storage** - RESTful API for file management
   - Local storage in `docker/volumes/storage/` by default
   - S3 support available via `docker/docker-compose.s3.yml` overlay
   - Permissions managed through PostgreSQL

7. **Edge Runtime (functions)** - Deno-based serverless functions
   - Main router: `docker/volumes/functions/main/index.ts`
   - Functions deployed in `docker/volumes/functions/<function-name>/`
   - JWT verification controlled by `FUNCTIONS_VERIFY_JWT`

8. **Supavisor** - PostgreSQL connection pooler
   - Transaction pooling on port 6543
   - Configurable pool sizes via `POOLER_*` environment variables

### PostgreSQL Setup

Database initialization happens through SQL scripts in `docker/volumes/db/`:
- `roles.sql` - Creates service roles with passwords from `$POSTGRES_PASSWORD`
- `jwt.sql` - JWT token configuration
- `webhooks.sql` - Webhook support
- `realtime.sql` - Realtime schema and extensions
- `storage.sql` - Storage schema
- `logs.sql` - Logging configuration
- `pooler.sql` - Connection pooler setup
- `init/data.sql` - Custom seed data (dev environment)

### Configuration Management

All configuration is centralized in `docker/.env`:
- Copy `docker/.env.example` to `docker/.env` before first run
- **Production**: Must regenerate all secrets using `./docker/scripts/generate-keys.sh`
- JWT tokens (ANON_KEY, SERVICE_ROLE_KEY) must match JWT_SECRET
- Kong interpolates environment variables at runtime from the .env file

### Development vs Production

**Development mode** (`docker/dev/docker-compose.dev.yml`):
- Includes Inbucket mail server (web UI on port 9000, SMTP on port 2500)
- Fresh database on each start (no persistent volumes)
- Studio development build with file watching
- Meta service exposed on port 5555

**Production considerations**:
- Change all default passwords and secrets
- Review Kong CORS settings
- Set up proper backup procedures for `docker/volumes/db/data/`
- Use TLS/SSL with proper certificates
- Consider using S3 for storage (`docker/docker-compose.s3.yml`)

### Database Schema (Single Source of Truth)

`supabase/migrations/` がスキーマの唯一のソース。6つのマイグレーションファイルで構成:

- `20260225000001_create_notes_table.sql` - notesテーブル、RLS、インデックス
- `20260225000002_create_storage_bucket.sql` - note-attachmentsバケット + 4ポリシー
- `20260225000003_create_advanced_search.sql` - `search_notes_advanced()` RPC
- `20260225000004_create_tags_function.sql` - `get_recent_tags()` RPC
- `20260225000005_create_get_referencing_notes.sql` - `get_quoting_notes()` / `get_reply_notes()` RPC
- `20260226000001_fix_advisor_warnings.sql` - Supabase Advisor指摘修正（search_path固定、RLS最適化、未使用インデックス削除、pg_trgmスキーマ移動）

**Docker Compose同期**: `./docker/scripts/generate-init-sql.sh` を実行すると、マイグレーションを結合して `docker/volumes/db/init/data.sql` を生成します。マイグレーション追加時は必ず実行してください。

**Storage初期化**: マイグレーション002でバケットとポリシーが定義されています。Docker Compose dev環境では`cd docker && docker compose up`時に`data.sql`経由で自動適用されます。

### Ports

Key exposed ports:
- 8000: Kong HTTP (main API gateway)
- 8443: Kong HTTPS
- 3000: Studio (if not behind Kong)
- 9000: Inbucket web UI (dev only)
- 2500: Inbucket SMTP (dev only)
- 5555: Postgres Meta (dev only)
- 6543: Supavisor transaction pooling

### Analytics Stack

Logs and analytics use Vector → Logflare pipeline:
- Vector configuration: `docker/volumes/logs/vector.yml`
- Logflare provides the analytics backend
- Can be switched to BigQuery by setting `NEXT_ANALYTICS_BACKEND_PROVIDER=bigquery`

## Important Files

- `docker/docker-compose.yml` - Main service definitions
- `docker/docker-compose.s3.yml` - S3 storage overlay
- `docker/dev/docker-compose.dev.yml` - Development overrides
- `docker/.env` - All configuration variables
- `docker/CHANGELOG.md` - Service updates and breaking changes
- `docker/versions.md` - Complete image version history for rollbacks
- `docker/volumes/api/kong.yml` - API gateway routing and ACLs
- `docker/volumes/functions/main/index.ts` - Edge functions router (self-hosted only)
- `docker/volumes/db/init/data.sql` - Combined init SQL for Docker Compose (generated from migrations)
- `supabase/config.toml` - Supabase CLI configuration
- `supabase/migrations/` - Migration files (Single Source of Truth for schema)
- `supabase/functions/` - Edge Functions for Supabase Cloud deployment
- `docker/scripts/generate-init-sql.sh` - Regenerates docker/volumes/db/init/data.sql from migrations
- `scripts/deploy.js` - Production deploy script
- `.github/workflows/ci.yml` - PR migration integrity check
- `.github/workflows/deploy.yml` - Auto-deploy on main push

## AI-Friendly REST API (`/functions/v1/api`)

A single Edge Function provides a standard RESTful API requiring only `Authorization: Bearer <jwt>`.

Base URL: `{SUPABASE_URL}/functions/v1/api`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/notes` | List notes (cursor pagination: `?limit=50&cursor=<iso>`) |
| GET | `/notes/:id` | Get single note |
| POST | `/notes` | Create note (`{"content":"...","reply_to_id?":"...","repost_of_id?":"..."}`) |
| PATCH | `/notes/:id` | Update note (`{"content":"..."}`) |
| DELETE | `/notes/:id` | Soft delete note |
| GET | `/search` | Search (`?q=keyword+%23tag&tags=t1,t2&date_start=&date_end=&operator=AND`) |
| GET | `/tags` | Recent tags (`?limit=20`) |
| GET | `/notes/:id/replies` | Replies to a note |
| GET | `/notes/:id/quotes` | Notes that quote a note |

Response format: `{"data": ...}` or `{"error": {"code": "...", "message": "..."}}`. List endpoints include `"next_cursor"`.

### Usage Examples

```bash
# Get JWT token
TOKEN=$(curl -s "$SUPABASE_URL/auth/v1/token?grant_type=password" \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}' | jq -r '.access_token')

# List notes
curl "$SUPABASE_URL/functions/v1/api/notes" -H "Authorization: Bearer $TOKEN"

# Create note
curl -X POST "$SUPABASE_URL/functions/v1/api/notes" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"content":"# Hello\nWorld #test"}'

# Search
curl "$SUPABASE_URL/functions/v1/api/search?q=hello+%23test" -H "Authorization: Bearer $TOKEN"

# Get tags
curl "$SUPABASE_URL/functions/v1/api/tags" -H "Authorization: Bearer $TOKEN"
```

### Files

- `supabase/functions/api/index.ts` — Supabase Cloud deployment
- `docker/volumes/functions/api/index.ts` — Docker Compose self-hosted copy (identical)

## Common Issues

- Always check `docker/CHANGELOG.md` before updating for breaking changes
- Container name for realtime includes tenant: `realtime-dev.supabase-realtime`
- Kong configuration uses bash variable interpolation, not direct env var substitution
- Database condition checks are enabled by default; disable for external PostgreSQL
- S3 storage requires separate compose file overlay
