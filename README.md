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

You need Node 22 (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
```

Before you push, run the same checks CI runs:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## How to contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md).
