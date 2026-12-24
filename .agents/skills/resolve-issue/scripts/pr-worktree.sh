#!/usr/bin/env bash
set -euo pipefail

NUM="${1:?usage: pr-worktree.sh <pr-number> <base-sha>}"
BASE="${2:?pinned base commit required}"
[[ "$NUM" =~ ^[0-9]+$ ]] || { echo "error: PR number must be numeric" >&2; exit 1; }
[[ "$BASE" =~ ^[a-f0-9]{40}$ && "$(git rev-parse --verify "${BASE}^{commit}")" == "$BASE" ]] || { echo "error: expected a fetched, full base SHA" >&2; exit 1; }

GIT_DIR=$(cd "$(git rev-parse --git-dir)" && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)
if [ "$GIT_DIR" != "$GIT_COMMON" ]; then
  echo "error: already inside a linked worktree. Run this from the main checkout." >&2
  exit 1
fi

MAIN=$(git rev-parse --show-toplevel)
WT_DIR="$MAIN/.worktrees/pr-$NUM"

if ! git -C "$MAIN" check-ignore -q .worktrees/; then
  echo "error: .worktrees/ is not gitignored. Add it before creating worktrees." >&2
  exit 1
fi

git -C "$MAIN" worktree add -q --detach "$WT_DIR" "$BASE"
(cd "$WT_DIR" && yarn install --immutable)
echo "$WT_DIR"
