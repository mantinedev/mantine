#!/usr/bin/env bash
set -euo pipefail

head=$(git rev-parse HEAD)
base=$(git merge-base "${1:-master}" "$head")
echo "branch      $(git rev-parse --abbrev-ref HEAD)"
echo "merge-base  $base"
echo "head        $head"
echo "commits     $(git rev-list --count "$base..$head")"
git diff --shortstat "$base" "$head"
status=$(git status --porcelain --untracked-files=all)
if [[ -n "$status" ]]; then
  echo "!! Uncommitted changes are outside this scope. Preserve them and isolate the review."
fi

echo "Changed source files per package (excluding tests and stories):"
git diff --name-only "$base" "$head" -- 'packages/**/src/**' |
  awk -F/ '/\.(ts|tsx|css)$/ && !/\.(test|story)\./ { print $2 "/" $3 }' |
  sort | uniq -c | sort -rn

echo "New packages (check registration):"
git diff --no-renames --name-only --diff-filter=A "$base" "$head" -- ':(glob)packages/@mantine/*/package.json' |
  awk -F/ '{ print $2 "/" $3 }'

echo "Prior review commits (also check the release report):"
"$(dirname "$0")/prior-decisions.sh" --base "$base" --rounds
