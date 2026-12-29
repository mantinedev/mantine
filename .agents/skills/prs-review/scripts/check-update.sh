#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 3 || ! $1 =~ ^[1-9][0-9]*$ || ! $2 =~ ^[a-f0-9]{40}$ ||
      ! $3 =~ ^[a-zA-Z0-9_-]+/[a-zA-Z0-9_.-]+:.+$ ]]; then
  echo "usage: check-update.sh <pr> <head-sha> <fork:branch>" >&2
  exit 1
fi

fork=${3%%:*}
ref="refs/heads/${3#*:}"
labeled=$(gh api --paginate --slurp "repos/mantinedev/mantine/issues/$1/events?per_page=100" |
  jq -er '
    [.[][] | select(.label.name == "Changes requested" and (.event == "labeled" or .event == "unlabeled"))]
    | sort_by(.created_at) | last
    | if .event == "labeled" then .created_at | fromdateiso8601 else error("Cannot confirm Changes requested") end
  ')

activity=$(gh api -X GET "repos/$fork/activity" -f "ref=$ref" -F per_page=1)
jq -er --arg ref "$ref" --arg head "$2" --argjson labeled "$labeled" '
  .[0] | if .ref != $ref or .after != $head then error("Cannot confirm branch activity for the snapshot head")
  elif (.timestamp | fromdateiso8601) > $labeled then "UPDATED"
  else "UNCHANGED" end
' <<<"$activity"
