#!/usr/bin/env bash
# Ship the current branch: push → pull request → auto-merge when green → back on main.
#
#   pnpm ship            push, open the PR (title/body from the commits), enable auto-merge,
#                        wait for the checks, then switch to an updated main
#   pnpm ship --no-wait  same, but return right after enabling auto-merge
#
# Run by a human: Claude is not allowed to push (CLAUDE.md, .claude/settings.json).
set -euo pipefail

wait=true
[[ "${1:-}" == "--no-wait" ]] && wait=false

branch=$(git branch --show-current)
if [[ -z "$branch" || "$branch" == "main" ]]; then
  echo "✗ You're on '${branch:-a detached HEAD}'. Create a branch first: git switch -c my-change" >&2
  exit 1
fi
if [[ -n "$(git status --porcelain)" ]]; then
  echo "✗ Uncommitted changes. Commit or stash them first:" >&2
  git status --short >&2
  exit 1
fi

echo "→ Pushing $branch"
git push -u origin "$branch"

if pr=$(gh pr view "$branch" --json number --jq .number 2>/dev/null); then
  echo "→ Pull request #$pr already exists"
else
  gh pr create --fill --head "$branch" >/dev/null
  pr=$(gh pr view "$branch" --json number --jq .number)
  echo "→ Opened pull request #$pr: $(gh pr view "$pr" --json url --jq .url)"
fi

gh pr merge "$pr" --auto --squash >/dev/null
echo "→ Auto-merge on: #$pr merges by itself when CI and Lighthouse are green; Cloudflare then deploys."

$wait || exit 0

echo "→ Waiting for checks (Ctrl+C stops waiting; auto-merge stays on)"
# GitHub needs a few seconds after a push to register the new runs. Until then
# `gh pr checks` reports "no checks" (or the previous push's results), so wait
# until checks exist for the commit just pushed.
head=$(git rev-parse HEAD)
checks_registered() {
  [[ "$(gh pr view "$pr" --json headRefOid --jq .headRefOid)" == "$head" ]] || return 1
  # Required checks that belong to this commit and haven't finished are "pending".
  gh pr checks "$pr" --required --json state --jq '.[].state' 2>/dev/null | grep -q .
}
for _ in $(seq 1 30); do
  checks_registered && break
  sleep 3
done

if ! gh pr checks "$pr" --watch --required --interval 15; then
  echo "✗ A required check failed. Nothing was merged. Details: gh pr checks $pr" >&2
  exit 1
fi

for _ in $(seq 1 24); do
  [[ "$(gh pr view "$pr" --json state --jq .state)" == "MERGED" ]] && break
  sleep 5
done
if [[ "$(gh pr view "$pr" --json state --jq .state)" != "MERGED" ]]; then
  echo "… Checks are green but #$pr hasn't merged yet. It will on its own; run 'git switch main && git pull' later."
  exit 0
fi

git switch main >/dev/null
git pull --ff-only --quiet
git branch -D "$branch" >/dev/null 2>&1 || true
git fetch --prune --quiet
echo "✓ #$pr merged. You're on an up-to-date main; Cloudflare is deploying."
