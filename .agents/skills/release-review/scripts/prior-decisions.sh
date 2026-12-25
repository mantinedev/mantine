#!/usr/bin/env bash
set -euo pipefail

base=master
if [[ "${1:-}" == --base ]]; then
  base="${2:?missing base}"
  shift 2
fi
range="$(git merge-base "$base" HEAD)..HEAD"
pattern='code review|review fix|review issues|review feedback|apply review|release review|cycle[- ]review'

case "${1:-}" in
  --rounds)
    git log "$range" -i -E --grep="$pattern" --format='%h %as %s'
    ;;
  --all)
    git log "$range" -i -E --grep="$pattern" --format= --name-only |
      sort | uniq -c | awk '$1 >= 2 && NF > 1' | sort -rn
    ;;
  *)
    file="${1:?usage: prior-decisions.sh [--base ref] <file> [exact-text] | --all}"
    history() {
      git log "$range" --format='%h %as %s%n%b%x1e' "$@" -- "$file" |
        awk -v pattern="$pattern" -v RS='\036' -F'\n' 'NF {
          sub(/^\n/, "")
          print (tolower($0) ~ pattern ? "[REVIEW FIX] " : "") $1
        }'
    }
    echo "Changes to $file:"
    history
    if [[ -n "${2:-}" ]]; then
      echo "Commits adding or removing '$2':"
      history -S "$2"
    fi
    ;;
esac
