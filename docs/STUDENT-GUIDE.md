# Student guide: working as a team on this repo

This repo is a template for capstone teams of 2 or 3. It shows how software
teams work in 2026: small branches, pull requests, automated checks, preview
deploys, and AI agents that open PRs a human reviews.

Read [CONTRIBUTING.md](../CONTRIBUTING.md) for the rules and
[AGENTS.md](../AGENTS.md) for the architecture. This guide is the hands-on part.

## 1. Set up your team's copy (one person, about 15 minutes)

1. On GitHub, click **Use this template → Create a new repository**. Make it
   **public** (branch protection is free on public repos).
2. **Settings → Collaborators:** add your teammates with **Write** access.
3. Edit `.github/CODEOWNERS` and replace the username with your team's.
4. **Settings → General → Pull Requests:** allow **rebase merging** only, and
   turn on **Automatically delete head branches** and **Always suggest
   updating pull request branches**.
5. **Settings → Rules → Rulesets → New branch ruleset** for the default branch:
   - Require a pull request, with **1 approval**
   - Require status checks to pass: `lint`, `typecheck`, `unit-tests`,
     `build`, `db-tests`, `e2e`
   - Require branches to be up to date before merging
   - Block force pushes
6. **Projects → New project → Board**, and link it to your repo.

Templates copy files, not settings, which is why steps 4 and 5 are manual.

Deploying (Vercel and a hosted Supabase project) and the AI agent are optional
for your team. Everything below works locally and in CI with no accounts
beyond GitHub. Until you set up deploys, the **Preview** check will fail; you
can delete `.github/workflows/preview.yml` and `deploy.yml` if you don't need
them.

## 2. Run it locally (everyone)

You need Docker and Node 22. Or open the repo in VS Code and choose
**Reopen in Container** to get everything preinstalled.

```bash
npm install
cp .env.example .env.local
npm run db:start      # local Supabase in Docker
npm run dev           # http://localhost:3000
```

## 3. The daily loop

1. Pick an issue from the board and assign it to yourself.
2. `git switch main && git pull`, then `git switch -c feat/<issue>-<short-name>`.
3. Make one small change, run the checks, commit. Repeat.
4. Push and open a PR with `Closes #<issue>`.
5. Wait for green checks, ask a teammate to review, respond to comments.
6. **Rebase and merge.** Your commits land on `main` under your name.

Your commit history is part of your grade and your portfolio. Many small,
working commits show how you built it. One giant commit shows nothing.

## 4. Merge-conflict exercise (2 people, 15 minutes)

Merge conflicts happen when two people change the same lines. The point is to
practice resolving one calmly, before it happens on a deadline.

**Both teammates, at the same time:**

1. Create a branch from the latest `main`: `practice/conflict-<your-name>`.
2. In `src/app/page.tsx`, rewrite the tagline under the "Trivia Battle"
   heading. Write your own sentence, different from your teammate's.
3. Commit, push, and open a PR.

**Teammate A:** get it approved and merge it.

**Teammate B:** your PR now says the branch is out of date, and it can't be
updated automatically because of a conflict. Resolve it locally:

```bash
git switch main && git pull
git switch practice/conflict-<your-name>
git rebase main
```

Git stops and marks the conflict in `src/app/page.tsx`:

```
<<<<<<< HEAD
  (teammate A's sentence, now on main)
=======
  (your sentence)
>>>>>>> your commit
```

Decide what the line should be (keep one, or combine them), delete the
markers, then:

```bash
git add src/app/page.tsx
git rebase --continue
npm test                       # make sure it still works
git push --force-with-lease    # safe force-push of your own branch
```

CI runs again on the result. When it's green, get it approved and merge.
Then swap roles and do it again.

## 5. Hand an issue to the AI agent (optional)

If your instructor or team has set up the Claude agent (see
`.github/workflows/claude-agent.yml`; it needs a `CLAUDE_CODE_OAUTH_TOKEN`
repo secret and the Claude GitHub App installed on the repo):

1. Write a clear issue with acceptance criteria. The agent is only as good as
   the issue.
2. Add the `agent-ready` label. The agent comments on the issue with its
   progress, then opens a PR as `claude[bot]`.
3. The AI reviewer comments on every PR. Its notes are advice.
4. **A human reviews and approves.** If you approve it, you're responsible
   for it, so read every line, run it locally if unsure, and ask the agent
   for changes by commenting `@claude ...` on the PR.

## 6. What "done" looks like for a feature

- The OpenAPI contract, the `/api/v1` route and the `api` database entrypoint
  are all updated (see AGENTS.md)
- Unit tests, database tests and end-to-end tests cover it
- All checks are green, and a teammate approved it
- The issue closed automatically when the PR merged
