#!/usr/bin/env bash
set -euo pipefail

REPO="mantinedev/mantine"

if [[ $# -ne 2 ]]; then
  echo "usage: $(basename "$0") <pr-number> <reviewed-head-sha>" >&2
  exit 64
fi

PR="$1"
SHA="$2"

if ! [[ "$PR" =~ ^[0-9]+$ ]]; then
  echo "error: PR number must be numeric: $PR" >&2
  exit 64
fi

if ! [[ "$SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "error: reviewed SHA must be a full 40-character lowercase commit hash: $SHA" >&2
  exit 64
fi

require_current_head() {
  local state head
  read -r state head < <(gh pr view "$PR" --repo "$REPO" --json state,headRefOid,isDraft --jq 'select(.isDraft == false) | .state + " " + .headRefOid')

  if [[ "$state" != "OPEN" ]]; then
    echo "error: PR #$PR is $state, not OPEN" >&2
    exit 1
  fi

  if [[ "$head" != "$SHA" ]]; then
    echo "error: PR #$PR head is $head, not the reviewed commit $SHA. Screen the new commits before approving." >&2
    exit 1
  fi
}

require_current_head
RUN_IDS=$(gh api "repos/$REPO/actions/runs?head_sha=$SHA&status=action_required&per_page=100" \
  --jq '.workflow_runs[] | select(.event == "pull_request") | .id')

if [[ -z "$RUN_IDS" ]]; then
  RUN_IDS=$(gh api graphql -F number="$PR" -f query="
    query(\$number: Int!) {
      repository(owner: \"mantinedev\", name: \"mantine\") {
        pullRequest(number: \$number) {
          commits(last: 1) {
            nodes {
              commit {
                oid
                checkSuites(first: 100) {
                  nodes { conclusion workflowRun { databaseId event } }
                }
              }
            }
          }
        }
      }
    }" --jq ".data.repository.pullRequest.commits.nodes[].commit
      | select(.oid == \"$SHA\") | .checkSuites.nodes[]
      | select(.conclusion == \"ACTION_REQUIRED\" and .workflowRun.event == \"pull_request\")
      | .workflowRun.databaseId")
fi

if [[ -z "$RUN_IDS" ]]; then
  echo "no action_required runs for PR #$PR at $SHA"
  exit 0
fi

for ID in $RUN_IDS; do
  if [[ ! "$ID" =~ ^[0-9]+$ ]]; then
    echo "error: invalid workflow run id" >&2
    exit 1
  fi
  RUN=$(gh api "repos/$REPO/actions/runs/$ID" --jq '
    [.head_sha, .event, .conclusion,
     ([.pull_requests[]?.number | tostring] | join(",") | if . == "" then "-" else . end),
     .head_repository.full_name, .head_branch] | @tsv')
  IFS=$'\t' read -r RUN_SHA EVENT CONCLUSION LINKED HEAD_REPO HEAD_REF <<<"$RUN"
  if [[ "$RUN_SHA" != "$SHA" || "$EVENT" != pull_request || "$CONCLUSION" != action_required ]]; then
    echo "error: run $ID is not awaiting approval for the reviewed commit $SHA" >&2
    exit 1
  fi
  if [[ "$LINKED" == "-" && -n "$HEAD_REPO" && -n "$HEAD_REF" ]]; then
    MATCHES=$(gh api -X GET --paginate "repos/$REPO/pulls" \
      -f head="${HEAD_REPO%%/*}:$HEAD_REF" -f state=all -f per_page=100 \
      --jq '.[] | [.number, .head.repo.full_name, .head.ref, .head.sha] | @tsv' |
      while IFS=$'\t' read -r NUMBER FORK REF COMMIT; do
        if [[ "$FORK" == "$HEAD_REPO" && "$REF" == "$HEAD_REF" && "$COMMIT" == "$SHA" ]]; then
          echo "$NUMBER"
        fi
      done)
    if [[ "$MATCHES" == "$PR" ]]; then
      LINKED="$PR"
    fi
  fi
  if [[ "$LINKED" != "$PR" ]]; then
    echo "error: run $ID is not uniquely associated with PR #$PR" >&2
    exit 1
  fi
  require_current_head
  gh api -X POST "repos/$REPO/actions/runs/$ID/approve" >/dev/null
  echo "approved run $ID (https://github.com/$REPO/actions/runs/$ID)"
done
