# Local Development Guide

## Environment Overview

This project has two environments:

```
┌─────────────────────────────────────────────────────────┐
│  Local environment (supabase start)                      │
│  PostgreSQL + Auth + Storage all running locally         │
│  Impact on production DB: zero                           │
└─────────────────────────────────────────────────────────┘
          ↕ sync schema via supabase db push / db pull
┌─────────────────────────────────────────────────────────┐
│  Production environment (Supabase Cloud + Vercel)        │
│  The environment that real users interact with           │
└─────────────────────────────────────────────────────────┘
```

| | Local | Production |
|---|---|---|
| Supabase URL | `http://127.0.0.1:54321` | `https://<your-project-ref>.supabase.co` |
| Studio | `http://127.0.0.1:54323` | Supabase Dashboard |
| Email confirmation | Inbucket `http://127.0.0.1:54324` | Real email delivery |
| DB changes | Applied instantly via `supabase db reset` | Applied via `supabase db push` |
| Data | Dev dummy data only | Real user data |

---

## Local Environment Setup

### Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli/getting-started) installed
- Docker Desktop running

### Initial Setup

```bash
# 1. Start the local stack (first run downloads Docker images — takes a few minutes)
supabase start
```

After startup, the following connection info is displayed (values are the same on every start):

```
API URL: http://127.0.0.1:54321
DB URL:  postgresql://postgres:postgres@127.0.0.1:54322/postgres
Studio:  http://127.0.0.1:54323
Inbucket:http://127.0.0.1:54324
Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```bash
# 2. Apply migrations to build the DB schema
supabase db reset

# 3. Set up frontend environment variables for local use
cd frontend
cp ../.env.local.example .env.local
# Edit .env.local (see next section)

# 4. Start the frontend
npm install
npm run dev
# → http://localhost:3000
```

### frontend/.env.local Configuration

**For local environment:**

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**For production (temporary verification only):**

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Get the production Anon Key from Supabase Dashboard → Settings → API → `anon public`.

> **Note:** `.env.local` is listed in `.gitignore` and will never be committed.
> Only use production values locally for temporary verification — always revert afterward.

---

## Daily Development Workflow

### Starting development

```bash
supabase start    # Start local stack (fast after the first run)
cd frontend && npm run dev
```

### Modifying the schema

```bash
# 1. Create a new migration file
supabase migration new <description-of-change>
# → creates supabase/migrations/<timestamp>_<description>.sql

# 2. Write the SQL (edit the file in your editor)

# 3. Apply locally and verify
supabase db reset

# 4. If everything looks good, push to production
supabase db push

# 5. Regenerate the Docker Compose init SQL
./docker/scripts/generate-init-sql.sh
```

### Ending a development session

```bash
supabase stop              # Stop while preserving data
supabase stop --no-backup  # Stop and discard data (rebuild with db reset next time)
```

### Verifying production state locally

Edit `frontend/.env.local` with the production values and run `npm run dev`.
Always revert to local values after you are done.

---

## Comparison: Docker Compose vs Supabase CLI

Previously, `docker compose up` was used to run a self-hosted Supabase stack.
`supabase start` is its successor. Key differences:

| | `docker compose up` (legacy) | `supabase start` (current) |
|---|---|---|
| Config file | `docker/.env` + `docker/docker-compose.yml` | `supabase/config.toml` |
| Schema management | Manual updates to `docker/volumes/db/init/data.sql` | `supabase/migrations/` as single source of truth |
| Studio URL | `http://localhost:3000` | `http://127.0.0.1:54323` |
| API URL | `http://localhost:8000` | `http://127.0.0.1:54321` |
| DB reset | Delete containers + restart | `supabase db reset` |
| Production deploy | Manually copy-paste SQL | `supabase db push` |

The Docker Compose environment still works using `docker/volumes/db/init/data.sql`
(auto-generated from migrations via `./docker/scripts/generate-init-sql.sh`).

---

## Troubleshooting

### `supabase start` fails

Make sure Docker Desktop is running:

```bash
docker info  # No errors = OK
supabase start
```

### Signed up locally but cannot log in

Local environment may require email confirmation.
Check Inbucket (`http://127.0.0.1:54324`) for the confirmation email and click the link.

Alternatively, disable email confirmation in `supabase/config.toml`:

```toml
[auth.email]
enable_confirmations = false
```

Restart with `supabase stop && supabase start` after the change.

### Want to wipe the local DB

```bash
supabase db reset  # Re-applies all migrations and rebuilds the DB from scratch
```

### Check schema diff between local and production

```bash
supabase db diff --linked  # Show diff between local and production
```
