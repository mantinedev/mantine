#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 || $# -gt 2 || ! "$1" =~ ^[1-9][0-9]*$ ]]; then
  echo "usage: check-issue.sh <issue-number> [pr-body-file]" >&2
  exit 1
fi

url=$(gh issue view "$1" --repo mantinedev/mantine --json url,state --jq 'select(.state == "OPEN") | .url')
if [[ "$url" != "https://github.com/mantinedev/mantine/issues/$1" ]]; then
  echo "Expected an open issue in mantinedev/mantine, got: ${url:-none}" >&2
  exit 1
fi

if [[ $# == 2 ]]; then
  if ! grep -Eq "^(Fixes|Refs) #${1}$" -- "$2"; then
    echo "Expected Fixes #$1 or Refs #$1 on its own line" >&2
    exit 1
  fi
  footer=$(tail -n 1 "$(dirname "$0")/../references/pull-request.md")
  if [[ -z "$footer" || "$(tail -n 1 -- "$2")" != "$footer" ]]; then
    echo "Expected the contribute skill version footer from the PR template" >&2
    exit 1
  fi
fi
