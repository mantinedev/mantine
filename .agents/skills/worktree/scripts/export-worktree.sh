#!/usr/bin/env bash
set -euo pipefail

SLUG="${1:-}"
if [[ ! "$SLUG" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "usage: export-worktree.sh <slug>" >&2
  exit 1
fi

GIT_DIR=$(cd "$(git rev-parse --git-dir)" && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)
if [ "$GIT_DIR" != "$GIT_COMMON" ]; then
  echo "error: run this from the main checkout, not from inside a worktree." >&2
  exit 1
fi

MAIN=$(git rev-parse --show-toplevel)
BRANCH="wt/$SLUG"
WT_DIR="$MAIN/.worktrees/$SLUG"
cd "$MAIN"

if [ ! -f "$WT_DIR/.git" ] || [ "$(git -C "$WT_DIR" branch --show-current)" != "$BRANCH" ]; then
  echo "error: expected $BRANCH in $WT_DIR." >&2
  exit 1
fi

WT_GIT_DIR=$(git -C "$WT_DIR" rev-parse --absolute-git-dir)
if ! read -r BASE < "$WT_GIT_DIR/mantine-base" || ! git merge-base --is-ancestor "$BASE" HEAD; then
  echo "error: return to a branch containing the worktree's original base before exporting." >&2
  exit 1
fi

STATUS=$(git -C "$WT_DIR" status --porcelain --untracked-files=all)
if [ -n "$STATUS" ]; then
  echo "error: $WT_DIR has uncommitted changes. Commit them on $BRANCH first." >&2
  printf '%s\n' "$STATUS" >&2
  exit 1
fi

TEMP=$(mktemp -d -t "wt-export.XXXXXX")
trap 'rm -rf "$TEMP"' EXIT

CONFLICT=0
git merge-tree --write-tree HEAD "$BRANCH" > "$TEMP/merge" || CONFLICT=$?
if [ "$CONFLICT" -gt 1 ]; then
  exit "$CONFLICT"
fi

read -r TREE < "$TEMP/merge"
PATHS=$(git diff --name-only --no-renames HEAD "$TREE")

if [ -z "$PATHS" ]; then
  sed '1d' "$TEMP/merge" >&2
  echo "nothing to export: $BRANCH has no changes relative to HEAD"
  exit "$CONFLICT"
fi

if [ "$(git config --bool --default false core.ignorecase)" = true ]; then
  COLLISIONS=$(printf '%s\n' "$PATHS" | sort -f | uniq -di)
  if [ -n "$COLLISIONS" ]; then
    echo "error: case-only renames cannot be exported unstaged. Use a distinct name in the worktree:" >&2
    printf '%s\n' "$COLLISIONS" >&2
    exit 1
  fi
fi

CHANGELOG=$(printf '%s\n' "$PATHS" | grep '^apps/mantine.dev/src/pages/changelog/' || true)
if [ -n "$CHANGELOG" ]; then
  echo "warning: patch touches the changelog, which worktree agents should not edit:" >&2
  printf '%s\n' "$CHANGELOG" | sed 's/^/  /' >&2
fi

git diff --name-only --no-renames -z HEAD "$TREE" > "$TEMP/paths"
check_overlap() {
  local message="$1" overlap
  shift
  overlap=$(xargs -0 git --literal-pathspecs "$@" -- < "$TEMP/paths")
  if [ -n "$overlap" ]; then
    echo "error: these paths are $message in the main checkout:" >&2
    printf '%s\n' "$overlap" | sed 's/^/  /' >&2
    exit 1
  fi
}

check_overlap 'already staged' diff --cached --name-only --no-renames
check_overlap 'modified but not staged' diff --name-only --no-renames
check_overlap 'untracked or ignored' ls-files --others

while IFS= read -r -d '' file; do
  while [[ "$file" == */* ]]; do
    file=${file%/*}
    if [ -L "$file" ] || { [ -e "$file" ] && [ ! -d "$file" ]; }; then
      if [ "$(git cat-file -t "HEAD:$file" 2>/dev/null)" = blob ]; then
        continue
      fi
      echo "error: $file blocks an export path in the main checkout." >&2
      exit 1
    fi
  done
done < "$TEMP/paths"

cp "$(git rev-parse --git-path index)" "$TEMP/index"
GIT_INDEX_FILE="$TEMP/index" git read-tree -m -u HEAD "$TREE"
if [ "$CONFLICT" -ne 0 ]; then
  sed '1d' "$TEMP/merge" >&2
  echo "3-way apply did not complete cleanly; inspect working-tree conflicts. Export paths are unstaged." >&2
  exit 1
fi

echo "exported $BRANCH into $MAIN as unstaged changes (3-way apply)"
printf '%s\n' "$PATHS" | sed 's/^/  /'

if ! git -c status.showUntrackedFiles=all worktree remove "$WT_DIR"; then
  echo "error: export succeeded but cleanup failed. Inspect $WT_DIR before retrying removal." >&2
  exit 1
fi

echo "removed $WT_DIR; kept branch $BRANCH"
