#!/usr/bin/env bash
set -euo pipefail

fail() {
  echo "$*" >&2
  exit 1
}

if [[ ! ${1:-} =~ ^[1-9][0-9]*$ || ! ${2:-} =~ ^[1-9][0-9]*$ ||
      ! ${3:-} =~ ^(master|[0-9]+\.[0-9]+|v[0-9]+)$ || ! ${4:-} =~ ^[a-f0-9]{40}$ ||
      ${5:-} != *:* ]] ||
   [[ $# != 5 && ( $# != 7 || $6 != --push || ! $7 =~ ^[a-f0-9]{40}$ ) ]]; then
  fail "usage: repair.sh <pr> <issue> <base-ref> <head-sha> <fork:branch> [--push <fix-sha>]"
fi

pr=$1
issue=$2
base=$3
head=$4
target=$5
fork=${target%%:*}
ref="refs/heads/${target#*:}"
url="git@github.com:$fork.git"
worktree=".worktrees/pr-$pr"
scripts=$(cd "$(dirname "$0")" && pwd -P)
body=$(mktemp)
trap 'rm -f "$body"' EXIT

check_pr() {
  local info heading attempt
  for attempt in 1 2 3; do
    info=$(gh api "repos/mantinedev/mantine/pulls/$pr")
    if [[ $1 != "$head" || $attempt == 3 ]] || jq -e '.mergeable != null' <<<"$info" >/dev/null; then
      break
    fi
    sleep 3
  done
  jq -e --arg base "$base" --arg head "$1" --arg target "$target" '
    .state == "open" and .draft == false and .labels == [] and
    .base.repo.full_name == "mantinedev/mantine" and .base.ref == $base and
    .head.sha == $head and (.head.repo.full_name + ":" + .head.ref) == $target and
    .head.repo.fork == true and .head.repo.owner.login == .user.login and
    .user.login != "rtivital" and .maintainer_can_modify == true
  ' <<<"$info" >/dev/null || fail "PR #$pr changed or is not an editable contributor fork"
  if [[ $1 == "$head" ]]; then
    case $(jq -r '.mergeable' <<<"$info") in
      true) ;;
      false) fail "PR #$pr: CONFLICTING with $base" ;;
      *) fail "PR #$pr: UNKNOWN mergeability" ;;
    esac
  fi
  jq -r '.body | gsub("\r\n"; "\n") | sub("\n+$"; "")' <<<"$info" >"$body"
  "$scripts/../../contribute/scripts/check-issue.sh" "$issue" "$body"
  while IFS= read -r heading; do
    grep -Fxq "$heading" "$body" || fail "Missing contribute section: $heading"
  done < <(grep '^## ' "$scripts/../../contribute/references/pull-request.md")
}

check_pr "$head"
git check-ref-format "$ref"
urls=$(git -c "remote.pr-review.url=$url" remote -v | awk '$1 == "pr-review" {print $2}')
[[ $urls == "$url"$'\n'"$url" ]] || fail "Unexpected fork URLs"
remote=$(git ls-remote --exit-code --refs "$url" "$ref")
[[ $remote == "$head"$'\t'"$ref" ]] || fail "The fork branch moved"
echo "PR #$pr: $target at $head"
if [[ $# == 5 ]]; then
  exit 0
fi

fix=$7
[[ $(git -C "$worktree" branch --show-current) == "pr-review/$pr" ]] || fail "Wrong review branch"
status=$(git -C "$worktree" status --porcelain)
[[ -z $status ]] || fail "Dirty review worktree"
[[ $(git --no-replace-objects -C "$worktree" rev-list --parents -1 HEAD) == "$fix $head" ]] ||
  fail "Expected the validated correction directly on the screened PR head"

git push --no-follow-tags --force-with-lease="$ref:$head" "$url" "$fix:$ref"
check_pr "$fix"
echo "Confirmed PR #$pr at $fix"
