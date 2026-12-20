# Contributing

This repo uses **GitHub Flow**. `main` is always deployable, and every change
reaches it through a pull request (PR). The same rules apply to people and to
AI agents.

## The loop

1. **Start from an issue.** Every piece of work has an issue that says what and
   why. Assign it to yourself (or to an agent) so nobody duplicates it, and
   move it to *In progress* on the project board.
2. **Branch from the latest `main`.**
   ```bash
   git switch main
   git pull
   git switch -c feat/42-short-description
   ```
   Use a prefix that says what kind of change it is (`feat/`, `fix/`, `docs/`,
   `chore/`, `test/`), then the issue number and a few words.
3. **Commit small slices, and prove each one.** Make one small change, run
   the checks (`npm run lint`, `npm run typecheck`, `npm test`), then commit.
   Every commit should leave the app working. The message says what changed,
   in the imperative ("Add login form", not "added stuff"). These commits land
   on `main` one by one, so they are your visible work history.
4. **Open a PR early.** Push the branch and open a PR, as a draft if it isn't
   ready. Fill in the template, and write `Closes #42` so merging the PR closes
   the issue.
5. **Get it green.** CI runs lint, type checks, unit tests and end-to-end tests
   on every push. A preview deploy gives reviewers a link to click.
6. **Get a review.** One teammate must approve. An AI review also runs, but it
   is advice, not approval: a human decides.
7. **Bring your branch up to date.** If `main` moved since you branched, GitHub
   asks you to update the branch. Do it by **rebasing**: your commits are
   replayed on top of the latest `main`. If two people changed the same lines,
   that is a **merge conflict**. Resolve it locally:
   ```bash
   git switch main && git pull
   git switch feat/42-short-description
   git rebase main         # Git stops at each conflicting commit. Fix the files, then:
   git add <files>
   git rebase --continue   # repeat until done
   git push --force-with-lease
   ```
   `--force-with-lease` is the safe force push: it refuses if someone else
   pushed to your branch in the meantime. Never force-push `main`.
   CI runs again on the result, which is the point: you test what will
   actually land on `main`.
8. **Rebase and merge.** Each commit from the PR lands on `main` in order, in a
   straight line, still credited to whoever wrote it. GitHub deletes the branch
   afterward.

## Rules on `main`

- No direct pushes. Everything goes through a PR.
- Required: passing checks and one approving review from someone other than
  the author.
- The branch must be up to date with `main` before merging.
- Only rebase merges, so `main` keeps every small commit and stays linear.

## Working with AI agents

Agents follow [AGENTS.md](AGENTS.md), which also sums up the architecture rules humans should follow. An agent works
on its own branch and opens a PR like anyone else. The human who approves the
PR is responsible for it, exactly as if they had written it.

## Secrets

Never commit API keys, passwords or `.env` files. Local values go in
`.env.local`, which git ignores. CI and deploys read secrets from GitHub and
Vercel settings.
