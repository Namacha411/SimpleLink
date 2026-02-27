# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

SimpleLink — Markdown note-taking app. Frontend is Next.js 16 (App Router) in `frontend/`. Backend is Supabase (PostgreSQL + Auth + Storage + Edge Functions). Two deployment modes: **Supabase CLI** (local dev) and **Docker Compose** (self-hosted, files in `docker/`).

## Commands

### Frontend (`frontend/`)

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run lint         # ESLint
npm run typecheck    # TypeScript check
npm run ci           # lint + typecheck

# Tests
npm run test:unit              # Vitest unit tests
npm run test:unit:watch        # Watch mode
npm run test:e2e               # Playwright E2E (Chromium)
npm run test:e2e:ui            # Playwright UI mode
npx playwright test e2e/notes.spec.ts  # Run single E2E test file

# Environment switching
npm run env:local   # Switch to local Supabase
npm run env:cloud   # Switch to Supabase Cloud
```

### Backend

```bash
# Supabase CLI (recommended for local dev)
supabase start              # Start local stack
supabase stop               # Stop local stack
supabase db reset           # Re-apply all migrations
supabase db diff            # Schema diff vs remote
supabase migration list     # List migration status
supabase db push            # Apply migrations to production
supabase functions deploy api  # Deploy Edge Function

# Docker Compose (self-hosted)
cd docker && docker compose up                          # Start all services
cd docker && docker compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml up  # Dev mode
cd docker && docker compose down                        # Stop
cd docker && ./reset.sh -y                             # Full reset

# After adding migrations, sync Docker init SQL:
./docker/scripts/generate-init-sql.sh

# Production secrets
./docker/scripts/generate-keys.sh
node scripts/deploy.js
```

## Architecture

### Frontend (`frontend/`)

- **App Router** routes: `home`, `notes/[id]`, `notes/new`, `search`, `activity`, `settings/*`, `login`, `signup`
- **Data fetching**: TanStack Query v5 + custom hooks in `hooks/`
- **State**: Zustand stores in `stores/`
- **Auth**: `contexts/AuthContext.tsx` via `@supabase/ssr`
- **Components**: `components/` (ui/, notes/, search/, layout/, tags/, timeline/, activity/)
- **Utilities**: `lib/` (supabase.ts, storage.ts, markdown.ts, export.ts, import.ts)

### Database Schema (`supabase/migrations/` — single source of truth)

| Migration | Contents |
|-----------|----------|
| `20260225000001` | `notes` table, RLS, FTS + trigram indexes |
| `20260225000002` | `note-attachments` storage bucket + 4 RLS policies |
| `20260225000003` | `search_notes_advanced(p_keywords, p_tags, p_date_start, p_date_end, p_operator)` RPC |
| `20260225000004` | `get_recent_tags(p_user_id, p_limit)` RPC |
| `20260225000005` | `get_quoting_notes(note_id)` / `get_reply_notes(note_id)` RPCs |
| `20260226000001` | Advisor fixes: search_path, RLS optimization, pg_trgm schema |
| `20260226000002` | Security: SECURITY INVOKER for functions, Storage policy hardening |

Docker Compose sync: run `./docker/scripts/generate-init-sql.sh` after every migration change.

### Edge Functions API (`/functions/v1/api`)

Both `supabase/functions/api/index.ts` (Cloud) and `docker/volumes/functions/api/index.ts` (Docker) are identical.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/notes` | List (cursor pagination `?limit=50&cursor=<iso>`) |
| POST | `/notes` | Create (`{"content":"...","reply_to_id?":"...","repost_of_id?":"..."}`) |
| GET/PATCH/DELETE | `/notes/:id` | Get / update / soft-delete |
| GET | `/notes/:id/replies` | Replies |
| GET | `/notes/:id/quotes` | Quoting notes |
| GET | `/search` | `?q=keyword+%23tag&tags=t1&date_start=&date_end=&operator=AND` |
| GET | `/tags` | Recent tags (`?limit=20`) |

Response: `{"data": ...}` or `{"error": {"code": "...", "message": "..."}}`. Lists include `"next_cursor"`.

### E2E Tests

- Requires Supabase backend at `http://localhost:8000`
- Test user: `test@example.com` / `testpassword123` (auto-created via `e2e/global-setup.ts`)
- Auth fixture: `e2e/fixtures/auth.ts` — skips gracefully if backend unreachable

### CI/CD (`.github/workflows/`)

- **ci.yml**: migration integrity (`supabase db reset`), ESLint, TypeScript, Vitest
- **deploy.yml**: auto-deploys to Supabase Cloud on push to `main` via `node scripts/deploy.js`

### Docker Compose Key Notes

- All config in `docker/.env` (copy from `docker/.env.example`)
- Dev overlay (`docker/dev/docker-compose.dev.yml`) adds Inbucket mail (port 9000) and fresh DB on each start
- Kong (port 8000) is the API gateway; config in `docker/volumes/api/kong.yml`
- Check `docker/CHANGELOG.md` before updating images
