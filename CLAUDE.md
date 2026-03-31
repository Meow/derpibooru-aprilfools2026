# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Philomena is a Phoenix/Elixir image booru platform. The dev environment runs entirely in Docker Compose with PostgreSQL, OpenSearch, Valkey (Redis-compatible), and an S3-compatible file store.

## Development CLI Setup

Add `scripts/path` to `PATH` to get the `philomena` CLI available globally:

```bash
export PATH="$PATH:/path/to/philomena/scripts/path"
```

## Common Commands

### Dev Server

```bash
philomena up                  # Start all services (builds containers)
philomena down                # Stop all services
philomena up --drop-db        # Restart with fresh database
philomena up --drop-cache     # Restart with fresh build cache
philomena clean               # Remove all volumes, containers, images
```

### Running Commands in the Container

`philomena exec <cmd>` runs commands inside the app container (via `docker exec`). The `lib.sh` script auto-forwards execution to the devcontainer.

```bash
philomena exec mix test                                # Run all tests
philomena exec mix test test/philomena/users_test.exs  # Run single test file
philomena exec mix test test/philomena/users_test.exs:42  # Run single test by line
```

### Mix Tasks (inside container)

```bash
mix format --check-formatted   # Check formatting
mix format                     # Auto-format code
mix credo                      # Lint
mix sobelow --config           # Security scan
mix deps.audit                 # Dependency vulnerability audit
mix dialyzer                   # Static type analysis
mix ecto.setup                 # Create DB + load schema + seeds
mix ecto.setup_dev             # Same + dev seeds
mix ecto.migrate               # Run pending migrations
mix ecto.reset                 # Drop and recreate DB
```

### Frontend (in `assets/`)

```bash
npm run build      # Production build (TypeScript + Vite)
npm run dev        # Development mode
npm run lint       # ESLint + Stylelint
npm run test       # Vitest unit tests
npm run test:watch # Vitest in watch mode with coverage
```

### Git Hook Setup

```bash
philomena init     # Installs pre-commit hook (auto-format + lightweight checks)
```

## Architecture

### Key Separation

- `lib/philomena/` — Business logic as Phoenix context modules (47+ modules). Each context owns its Ecto schemas and queries.
- `lib/philomena_web/` — Web layer: controllers, views, Slime templates, channels, plugs, router.
- `lib/philomena_media/` — Media processing (FFmpeg, ImageMagick).
- `lib/philomena_query/` — Search query parser for OpenSearch.
- `lib/philomena_proxy/` — Proxy utilities.
- `native/` — Rust NIFs (via Rustler) for markdown rendering.

### Request Flow

```
HTTP Request → PhilomenaWeb.Router → Controller → Plugs (auth/authz)
  → Context module (Philomena.*) → Ecto → PostgreSQL
  → View → Slime template → Response
```

Async work uses **Exq** (background jobs) with **Valkey** as the broker. Real-time features use **Phoenix.PubSub** and **Phoenix Channels** (WebSockets). Full-text search goes through **OpenSearch** via the `SearchIndexer` context and `philomena_query` parser.

### Core Domain Modules

- **Images** — Central entity; related modules handle votes, favorites, features, hides, tag changes.
- **Users** — Accounts, auth, registration; related modules cover fingerprints, IPs, name changes, statistics.
- **Tags** — Tag system with implications and aliases.
- **Comments / Posts / Topics** — Comment threads and forums.
- **Galleries** — User-curated collections.
- **Reports / Bans / DnpEntries / ModerationLogs** — Moderation tools.
- **Notifications** — User notification system.
- **Channels** — Live stream channels.
- **SearchIndexer** — Keeps OpenSearch in sync with database changes.

### Test Infrastructure

- `DataCase` (`test/support/data_case.ex`) — For tests needing the database (uses `Ecto.Adapters.SQL.Sandbox`).
- `ConnCase` (`test/support/conn_case.ex`) — For controller/integration tests.
- Fixtures live in `test/support/fixtures/`.

### Configuration

- `config/runtime.exs` — Runtime env vars (database URL, secrets, S3 config, etc.).
- `config/test.exs` — Disables captcha, pwned password checks, and uses SQL sandbox pool.
- `.formatter.exs`, `.credo.exs`, `.dialyzer_ignore.exs`, `.sobelow-conf` — Tooling config at repo root.
- `assets/.stylelintrc.yml`, `assets/.eslintrc.*` — Frontend linting config.

### Default Dev Credentials

- URL: http://localhost:8080
- Email: `admin@example.com`
- Password: `philomena123`
