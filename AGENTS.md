# Rules for AI agents (and humans)

Trivia Battle: Next.js 16 + Supabase. These rules apply to every agent
working in this repo, whatever tool it runs in. The human who approves your
PR is responsible for it, so make it easy to review.

## Workflow

- Work only on the issue you were given. One issue, one branch, one PR.
- Branch from the latest `main`: `feat/<issue>-<slug>` or `fix/<issue>-<slug>`.
- Commit in small slices. After each slice, run the checks below and commit
  only if they pass. Each commit message says what changed, in the imperative.
- Open the PR with the template filled in and `Closes #<issue>`.
- Never push to `main`, force-push someone else's branch, or change
  `.github/`, branch rules or secrets unless the issue asks for it.

## Architecture (required)

- **API-first.** Any new data access starts as a change to `api/openapi.yaml`,
  then a route handler under `src/app/api/v1/`, then a function in
  `src/server/`, then an `api` schema entrypoint. Breaking changes need a new
  version (`/api/v2`).
- **The UI never talks to Supabase.** Components call `/api/v1/*`. Only
  `src/server/` imports a Supabase client.

## Database access (required)

- **Every database call is an entrypoint in the `api` schema:**
  `api.<use_case>(input jsonb) returns jsonb`. One JSON object in, one out,
  never individual parameters. One entrypoint per `/api/v1` use case. No
  tables, views or helpers in `api`.
- `src/server/` calls it with `.schema("api").rpc("<use_case>", { input })`
  and never uses `.from()` on a table.
- Entrypoints are `security definer` with `set search_path = ''`, so they
  enforce their own rules. They read the caller with `auth.uid()` and never
  take identity (user id, owner id) as input. Return the exact OpenAPI shape.
  Missing and not-permitted both return `null`, which the route maps to 404.
- **Grant EXECUTE by name** to the role that calls it, on its own line in the
  migration that creates it. Nothing is granted by default.
- **Clients hold no privileges on `public` tables.** Never `grant` table
  access to `anon` or `authenticated`. Row level security stays on every
  table as a backstop.
- Every entrypoint gets pgTAP tests in `supabase/tests/`: as the owner, as
  another user, and as a signed-out visitor.
- **Errors** use the shared shape from `src/lib/api/v1/responses.ts`. Never
  return raw database errors.
- **Schema changes** are new files in `supabase/migrations/`
  (`npx supabase migration new <name>`). Never edit a merged migration. Every
  new table gets row level security and a test in `supabase/tests/`.
  Run `npm run db:types` after a migration and commit the result.
- Never send answers (`correct_index`) to players before the reveal.

## Checks (all must pass before you commit)

```bash
npm run lint
npm run api:lint
npm run typecheck
npm test
npm run db:test      # needs: npm run db:start
npm run test:e2e     # needs: npm run db:start
```

Add or update tests with every change: unit tests next to the code
(`*.test.ts`), API contract and UI tests in `e2e/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
