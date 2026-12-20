# team-workflow-demo

**Trivia Battle**, a small Next.js + Supabase app built the way a real team works in 2026:
short-lived branches, pull requests into a protected `main`, CI on every PR,
a preview deploy per PR, and AI agents that open and review PRs while a
human approves and merges.

The app itself is deliberately small. The workflow around it is the point.

> Work in progress. Each step of the build lands as its own pull request, so
> the [closed PRs](../../pulls?q=is%3Apr+is%3Aclosed) read as a history of how
> the project was set up.

## Run it locally

You need Node 22 (see `.nvmrc`) and Docker running.

```bash
npm install
cp .env.example .env.local
npm run db:start   # local Supabase in Docker: Postgres, Auth, API, Studio
npm run dev        # http://localhost:3000
```

Supabase Studio (a database UI) runs at http://127.0.0.1:54523. Sign in to the
app with `host@example.com` or `player@example.com`, password `password123`.

## The API

The app is API-first. The contract is [`api/openapi.yaml`](api/openapi.yaml),
written before the code that implements it.

| Endpoint | Returns |
| --- | --- |
| `GET /api/v1/packs` | Public question packs |
| `GET /api/v1/packs/{packId}` | One public pack with its questions (no answers) |

How the layers fit:

```
browser / phone / tests
  -> /api/v1/* route handlers          (validate the request, map errors to status codes)
  -> src/server/*                      (calls one entrypoint per use case)
  -> api.<use_case>(input jsonb)       (Postgres function: checks the caller, returns JSON)
  -> public tables                     (no client privileges; row level security as a backstop)
```

The UI never queries the database itself. The version is in the URL, so a
breaking change ships as `/api/v2` while v1 clients keep working. In the
database, only the `api` schema is reachable from outside: clients have no
privileges on tables, so even Supabase's auto-generated REST API returns
"permission denied" for them.

## The database lives in git

- `supabase/migrations/`: every schema change, as a numbered SQL file. Never
  edit one that has been merged. Add a new one with
  `npx supabase migration new <name>`.
- `supabase/seed.sql`: demo data for local and CI databases only.
- `supabase/tests/`: database tests, including the row level security rules.

Wipe and rebuild your local database at any time:

```bash
npm run db:reset   # drop everything, rerun all migrations, then the seed
npm run db:types   # regenerate TypeScript types after a migration
```

## Checks

Run the same checks CI runs before you push:

```bash
npm run lint
npm run api:lint   # OpenAPI contract
npm run typecheck
npm test           # unit tests
npm run db:test    # database tests
npm run build
```

## How to contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md). Capstone teams: start with the
[student guide](docs/STUDENT-GUIDE.md).
