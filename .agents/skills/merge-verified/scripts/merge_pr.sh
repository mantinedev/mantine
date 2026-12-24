#!/usr/bin/env bash
set -euo pipefail

REPO=mantinedev/mantine
BASE=master
NUM="${1:?usage: merge_pr.sh <pr-number> <head-sha-from-plan>}"
PLAN_SHA="${2:?usage: merge_pr.sh <pr-number> <head-sha-from-plan>}"
COMMENT="Thanks!"

if [[ $# != 2 || ! "$NUM" =~ ^[0-9]+$ || ! "$PLAN_SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "expected a PR number and a full head SHA" >&2
  exit 1
fi

fail() {
  echo "pr #$NUM: $*" >&2
  exit 2
}

info=""
for _ in 1 2 3 4 5 6 7 8 9 10; do
  info=$(gh pr view "$NUM" --repo "$REPO" \
    --json number,title,state,isDraft,baseRefName,mergeable,mergeStateStatus,headRefOid,labels,statusCheckRollup,closingIssuesReferences)
  [ "$(jq -r .mergeable <<<"$info")" != "UNKNOWN" ] && break
  sleep 3
done

state=$(jq -r .state <<<"$info")
[ "$state" = "OPEN" ] || fail "state is $state"
[ "$(jq -r .isDraft <<<"$info")" = "false" ] || fail "draft"
jq -e '[.labels[].name] | index("Verified")' <<<"$info" >/dev/null || fail "Verified label is gone"
base=$(jq -r .baseRefName <<<"$info")
[ "$base" = "$BASE" ] || fail "targets $base, not $BASE"
sha=$(jq -r .headRefOid <<<"$info")
[ "$sha" = "$PLAN_SHA" ] || fail "head commit changed since the plan ($PLAN_SHA -> $sha), re-review needed"
mergeable=$(jq -r .mergeable <<<"$info")
[ "$mergeable" = "MERGEABLE" ] || fail "mergeable state is $mergeable"
policy=$(jq -r .mergeStateStatus <<<"$info")
[ "$policy" = "CLEAN" ] || fail "merge policy state is $policy"
jq -e '
  def passed: (.status == "COMPLETED" and .conclusion == "SUCCESS") or .state == "SUCCESS";
  (.statusCheckRollup // []) as $c
  | ($c | any(passed))
    and ($c | all(passed or (.status == "COMPLETED" and (.conclusion == "SKIPPED" or .conclusion == "NEUTRAL"))))
' <<<"$info" >/dev/null || fail "CI not green on head commit"

subject=$(jq -r --arg repo "$REPO" '
  ([.closingIssuesReferences[]? | select((.repository.owner.login + "/" + .repository.name) == $repo)][0].number // .number) as $ref
  | (.title | sub(" \\(#[0-9]+\\)$"; "")) + " (#\($ref))"
' <<<"$info")
jq -en --arg subject "$subject" '$subject | test("^\\s*\\[release\\] version"; "i") | not' >/dev/null || fail "reserved release subject"

merge=(gh pr merge "$NUM" --repo "$REPO" --squash --subject "$subject" --body "" --match-head-commit "$sha")
comment=(gh pr comment "$NUM" --repo "$REPO" --body "$COMMENT")
if [ "${DRY_RUN:-0}" = "1" ]; then
  printf '%q ' "${merge[@]}"
  printf '\n'
  printf '%q ' "${comment[@]}"
  printf '\n'
  exit 0
fi

"${merge[@]}"

if ! "${comment[@]}" >/dev/null; then
  echo "pr #$NUM: merged as \"$subject\", but the comment failed" >&2
  exit 3
fi

echo "merged #$NUM: $subject"
