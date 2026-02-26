# SimpleLink - Personal Note Management System

A modern, privacy-focused note-taking application built with Next.js and Supabase.

## 🚀 Quick Links

- **[Deploy to Production](./docs/deployment.md)** - Deploy with Supabase CLI + Vercel
- **[Deployment Checklist](./docs/deployment-checklist.md)** - Comprehensive pre-launch checklist

## ✨ Features

- **Markdown Notes**: Write notes with full markdown support
- **File Attachments**: Upload and attach files to notes
- **Full-Text Search**: Powerful search across all your notes
- **Tag Support**: Organize notes with hashtags
- **Privacy First**: Row-level security ensures your data is yours alone
- **Responsive Design**: Works seamlessly on desktop and mobile

## 🏗️ Architecture

SimpleLink can be deployed in two ways:

### Production (Recommended)
- **Frontend**: Vercel (Next.js 15 with App Router)
- **Backend**: Supabase Cloud (fully managed PostgreSQL + Auth + Storage)

### Development (Local)
- **Frontend**: Next.js dev server
- **Backend**: Self-hosted Supabase via Docker Compose

## 📦 Getting Started

### Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli/getting-started) (`brew install supabase/tap/supabase` or `scoop install supabase`)
- Docker Desktop (for local development with Docker Compose)

### For Production Deployment

See [docs/deployment.md](./docs/deployment.md) for complete instructions.

Quick start:
```bash
# 1. Create Supabase Cloud project at https://supabase.com
# 2. Link and push migrations
supabase link --project-ref <your-project-ref>
supabase db push
# 3. Deploy to Vercel at https://vercel.com
```

### For Local Development (Supabase CLI)

```bash
# Start local Supabase stack (PostgreSQL, Auth, Storage, etc.)
supabase start

# Apply all migrations
supabase db reset

# Start frontend
cd frontend
cp ../.env.local.example .env.local
# Edit .env.local with credentials shown by `supabase start`
npm install
npm run dev
```

Visit http://localhost:3000

### For Local Development (Docker Compose / Self-Hosted)

1. **Start Supabase services**:
```bash
cd docker && docker compose up
```

2. **Configure frontend**:
```bash
cd frontend
cp ../.env.local.example .env.local
# Edit .env.local with local Supabase credentials
```

3. **Run development server**:
```bash
npm install
npm run dev
```

Visit http://localhost:3000

## 📖 Documentation

### Deployment
- [docs/deployment.md](./docs/deployment.md) - Production deployment guide (CLI-based)
- [docs/deployment-checklist.md](./docs/deployment-checklist.md) - Pre-launch checklist

### Development
- [docs/local-development.md](./docs/local-development.md) - Local environment setup and usage
- [CLAUDE.md](./CLAUDE.md) - Architecture and development guide
- [docker/CHANGELOG.md](./docker/CHANGELOG.md) - Service updates and changes
- [docker/versions.md](./docker/versions.md) - Docker image version history

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Deployment**: Vercel + Supabase Cloud
- **Local Development**: Docker Compose

## 🔒 Security

- Row Level Security (RLS) on all database tables
- User data isolation
- Secure file storage with user-scoped access
- JWT-based authentication
- HTTPS/SSL in production

## 🐳 Self-Hosted Supabase (Development)

This repository includes the official Docker Compose setup for self-hosted Supabase for local development.

Follow the detailed setup guide in our documentation: [Self-Hosting with Docker](https://supabase.com/docs/guides/self-hosting/docker)

The guide covers:
- Prerequisites (Git and Docker)
- Initial setup and configuration
- Securing your installation
- Accessing services
- Updating your instance

## What's Included

This Docker Compose configuration includes the following services:

- **[Studio](https://github.com/supabase/supabase/tree/master/apps/studio)** - A dashboard for managing your self-hosted Supabase project
- **[Kong](https://github.com/Kong/kong)** - Kong API gateway
- **[Auth](https://github.com/supabase/auth)** - JWT-based authentication API for user sign-ups, logins, and session management
- **[PostgREST](https://github.com/PostgREST/postgrest)** - Web server that turns your PostgreSQL database directly into a RESTful API
- **[Realtime](https://github.com/supabase/realtime)** - Elixir server that listens to PostgreSQL database changes and broadcasts them over websockets
- **[Storage](https://github.com/supabase/storage)** - RESTful API for managing files in S3, with Postgres handling permissions
- **[imgproxy](https://github.com/imgproxy/imgproxy)** - Fast and secure image processing server
- **[postgres-meta](https://github.com/supabase/postgres-meta)** - RESTful API for managing Postgres (fetch tables, add roles, run queries)
- **[PostgreSQL](https://github.com/supabase/postgres)** - Object-relational database with over 30 years of active development
- **[Edge Runtime](https://github.com/supabase/edge-runtime)** - Web server based on Deno runtime for running JavaScript, TypeScript, and WASM services
- **[Logflare](https://github.com/Logflare/logflare)** - Log management and event analytics platform
- **[Vector](https://github.com/vectordotdev/vector)** - High-performance observability data pipeline for logs
- **[Supavisor](https://github.com/supabase/supavisor)** - Supabase's Postgres connection pooler

## Documentation

- **[Documentation](https://supabase.com/docs/guides/self-hosting/docker)** - Setup and configuration guides
- **[docker/CHANGELOG.md](./docker/CHANGELOG.md)** - Track recent updates and changes to services
- **[docker/versions.md](./docker/versions.md)** - Complete history of Docker image versions for rollback reference

## Updates

To update your self-hosted Supabase instance:

1. Review [docker/CHANGELOG.md](./docker/CHANGELOG.md) for breaking changes
2. Check [docker/versions.md](./docker/versions.md) for new image versions
3. Update `docker/docker-compose.yml` if there are configuration changes
4. Pull the latest images: `cd docker && docker compose pull`
5. Stop services: `cd docker && docker compose down`
6. Start services with new configuration: `cd docker && docker compose up -d`

**Note:** Consider to always backup your database before updating.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on how to get started, submit pull requests, and report issues.

Please note that this project has a [Code of Conduct](./CODE_OF_CONDUCT.md). By participating, you are expected to uphold it.

## Community & Support

- [GitHub Issues](https://github.com/Namacha411/SimpleLink/issues) - Bug reports and feature requests
- [GitHub Discussions](https://github.com/Namacha411/SimpleLink/discussions) - Questions and general discussion
- [CONTRIBUTING.md](./CONTRIBUTING.md) - How to contribute

## Important Notes

### Security

⚠️ **The default configuration is not secure for production use.**

Before deploying to production, you must:
- Update all default passwords and secrets in the `docker/.env` file
- Generate new JWT secrets
- Review and update CORS settings
- Consider setting up a secure proxy in front of self-hosted Supabase
- Review and adjust network security configuration (ACLs, etc.)
- Set up proper backup procedures

See the [security section](https://supabase.com/docs/guides/self-hosting/docker#configuring-and-securing-supabase) in the documentation.

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) for details.
