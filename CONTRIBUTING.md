# Contributing to Supabase Note App

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Getting Started

### Prerequisites

- Node.js 20 or higher
- Docker and Docker Compose
- Git

### Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/supabase-project.git
   cd supabase-project
   ```

2. Set up environment variables:
   ```bash
   cp docker/.env.example docker/.env
   # Edit docker/.env with your configuration
   ```

3. Start the development environment:
   ```bash
   # Start Supabase services
   cd docker && docker compose up -d

   # Install frontend dependencies
   cd frontend
   npm install

   # Start Next.js dev server
   npm run dev
   ```

4. Access the application:
   - Frontend: http://localhost:3000
   - Supabase Studio: http://localhost:8000 (via Kong)

## Development Workflow

### Before Starting Work

1. Create a new branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

2. Make sure all tests pass:
   ```bash
   cd frontend
   npm run check  # Lint + TypeCheck
   npm run test:unit
   ```

### Making Changes

1. Write your code following our style guidelines
2. Add or update tests for your changes
3. Ensure all tests pass locally
4. Update documentation if needed

### Code Style

- Use TypeScript for all new code
- Follow the existing code style (enforced by ESLint)
- Add JSDoc comments for public functions
- Keep functions small and focused
- Use meaningful variable and function names

### Testing

We use Vitest for unit tests and Playwright for E2E tests.

#### Writing Unit Tests

Place unit tests in `frontend/__tests__/` matching the source file structure:

```
frontend/lib/markdown.ts
frontend/__tests__/lib/markdown.test.ts
```

Run unit tests:
```bash
npm run test:unit          # Run once
npm run test:unit:watch    # Watch mode
npm run test:unit:coverage # With coverage
```

#### Writing E2E Tests

E2E tests are in `frontend/tests/` and test the full application:

```bash
npm run test:e2e          # Run E2E tests
npm run test:e2e:ui       # Open Playwright UI
npm run test:e2e:headed   # Run with browser visible
```

### Commit Messages

Follow conventional commit format:

```
type(scope): brief description

Longer description if needed

Fixes #123
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:
```
feat(notes): add markdown export functionality
fix(auth): resolve session timeout issue
docs(readme): update installation instructions
test(storage): add unit tests for file validation
```

### Submitting a Pull Request

1. Push your branch to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

2. Create a pull request on GitHub:
   - Use a clear, descriptive title
   - Fill out the PR template
   - Link any related issues
   - Add screenshots for UI changes

3. Wait for CI checks to pass:
   - Lint and TypeScript checks
   - Unit tests
   - E2E tests
   - Security scans

4. Address review feedback:
   - Make requested changes
   - Push new commits to your branch
   - Request re-review when ready

## Project Structure

```
supabase-project/
├── frontend/               # Next.js application
│   ├── app/               # Next.js app directory (pages)
│   ├── components/        # React components
│   ├── lib/              # Utility functions
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript type definitions
│   ├── __tests__/        # Unit tests
│   └── tests/            # E2E tests
├── docker/               # Supabase Docker Compose template
│   ├── docker-compose.yml   # Supabase services
│   ├── dev/             # Development overrides
│   ├── volumes/         # Docker volumes (db, api, functions, etc.)
│   └── scripts/         # Docker/infra utility scripts
├── supabase/             # Supabase CLI (migrations, functions)
├── scripts/              # App-level scripts (deploy.js, switch-env.js)
└── .github/              # CI/CD workflows
```

## Key Technologies

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Backend**: Supabase (PostgreSQL, PostgREST, Auth, Storage, Realtime)
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand, TanStack Query
- **Testing**: Vitest, Playwright, Testing Library
- **CI/CD**: GitHub Actions

## Common Tasks

### Adding a New Feature

1. Plan the feature (create an issue first)
2. Write unit tests for utility functions
3. Implement the feature
4. Add E2E tests for user flows
5. Update documentation
6. Submit PR

### Fixing a Bug

1. Write a failing test that reproduces the bug
2. Fix the bug
3. Verify the test now passes
4. Submit PR with the fix and test

### Updating Dependencies

Dependencies are automatically updated by Dependabot weekly. Review and merge the PRs after CI passes.

## Getting Help

- Check existing issues and discussions
- Ask questions in issue comments
- Read the documentation in `/docs`
- Review the codebase for examples

## Code of Conduct

Be respectful and constructive. We aim to foster an inclusive and welcoming community.

## License

By contributing, you agree that your contributions will be licensed under the Apache License 2.0.
