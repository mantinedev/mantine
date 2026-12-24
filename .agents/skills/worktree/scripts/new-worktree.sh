#!/usr/bin/env bash
set -euo pipefail

SLUG="${1:-}"
if [[ ! "$SLUG" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "usage: new-worktree.sh <slug>" >&2
  exit 1
fi

GIT_DIR=$(cd "$(git rev-parse --git-dir)" && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)
if [ "$GIT_DIR" != "$GIT_COMMON" ]; then
  echo "error: already inside a linked worktree. Run this from the main checkout." >&2
  exit 1
fi

MAIN=$(git rev-parse --show-toplevel)
BASE_BRANCH=$(git branch --show-current)
WT_DIR="$MAIN/.worktrees/$SLUG"
BRANCH="wt/$SLUG"
MAIN_NM="$MAIN/node_modules"

if [ ! -d "$MAIN_NM" ]; then
  echo "error: $MAIN_NM is missing. Run 'yarn install' in the main checkout first." >&2
  exit 1
fi

if ! git -C "$MAIN" check-ignore -q .worktrees/; then
  echo "error: .worktrees/ is not gitignored. Add it before creating worktrees." >&2
  exit 1
fi

git -C "$MAIN" worktree add "$WT_DIR" -b "$BRANCH"
WT_GIT_DIR=$(git -C "$WT_DIR" rev-parse --absolute-git-dir)
git -C "$WT_DIR" rev-parse HEAD > "$WT_GIT_DIR/mantine-base"

bash "$(dirname "${BASH_SOURCE[0]}")/link-dependencies.sh" "$MAIN" "$WT_DIR"
DOCGEN="apps/mantine.dev/src/.docgen"

cat <<EOT

worktree   $WT_DIR
branch     $BRANCH
base       $BASE_BRANCH ($(git -C "$MAIN" rev-parse --short HEAD))
node_modules  real directory: third-party entries linked to the main checkout; workspace links resolve inside the worktree
docgen     $([ -d "$WT_DIR/$DOCGEN" ] && echo "copied from main checkout" || echo "not found in main checkout (run 'npm run docs:docgen' there first if you need the docs app)")

cd "$WT_DIR" and work there. Run 'npm run build' there before starting the docs app.
EOT
