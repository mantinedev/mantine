#!/usr/bin/env bash
set -euo pipefail

REPO=mantinedev/mantine
BASE=master

fetch() {
  gh pr list --repo "$REPO" --label Verified --state open --limit 1000 \
    --json number,title,url,author,baseRefName,isDraft,mergeable,mergeStateStatus,headRefOid,createdAt,statusCheckRollup
}

raw=$(fetch)
for _ in 1 2 3; do
  jq -e 'any(.[]; .mergeable == "UNKNOWN")' <<<"$raw" >/dev/null || break
  sleep 15
  raw=$(fetch)
done

jq --arg repo "$REPO" --arg base "$BASE" '
  def done: .status == "COMPLETED" or (.state != null and .state != "PENDING" and .state != "EXPECTED");
  def passed: (.status == "COMPLETED" and .conclusion == "SUCCESS") or .state == "SUCCESS";
  def green: passed or (.status == "COMPLETED" and (.conclusion == "SKIPPED" or .conclusion == "NEUTRAL"));
  map(
    (.statusCheckRollup // []) as $checks
    | (($checks | any(passed)) and ($checks | all(green))) as $ciGreen
    | ($checks | any(done | not)) as $ciPending
    | {
        number, title, url, createdAt, baseRefName, headRefOid, mergeable, mergeStateStatus,
        author: .author.login,
        ciGreen: $ciGreen,
        reason: (
          if .isDraft then "draft"
          elif .baseRefName != $base then "targets \(.baseRefName), not \($base)"
          elif (.title | test("^\\s*\\[release\\] version"; "i")) then "reserved release subject"
          elif .mergeable == "CONFLICTING" then "merge conflict with \($base)"
          elif .mergeable != "MERGEABLE" then "mergeable state is \(.mergeable), retry later"
          elif ($checks | length) == 0 then "no CI run on head commit"
          elif $ciPending then "CI still running on head commit, retry later"
          elif ($ciGreen | not) then "CI failed on head commit"
          elif .mergeStateStatus != "CLEAN" then "merge policy state is \(.mergeStateStatus)"
          else null
          end
        )
      }
  )
  | sort_by(.createdAt)
  | {
      repo: $repo,
      base: $base,
      ready: map(select(.reason == null)),
      skipped: map(select(.reason != null))
    }' <<<"$raw"
