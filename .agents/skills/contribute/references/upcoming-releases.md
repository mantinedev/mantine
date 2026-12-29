# Check upcoming releases

After reproducing a bug on `master`, set `skill` to the trusted `contribute` directory and run `node "$skill/scripts/upcoming-releases.mjs" "$BASE_SHA"`. It lists GitHub `mantinedev/mantine` branches newer than `master`'s major.minor as `X.Y<TAB>sha`, earliest first. Ignore local refs. Successful empty output means none exist; lookup failures block the decision.

For each tip, run `git fetch --no-write-fetch-head --no-tags https://github.com/mantinedev/mantine.git "$sha"`. In a temporary detached worktree at that SHA, run `yarn install --immutable` and replay the same public API reproduction without the proposed fix. Record branch, SHA and observed result. Remove only your fixtures and clean temporary worktree.

Stop at the first branch where the expected behavior passes and the implementation explains why. A matching commit message, removed API or broken reproduction is not proof. If all branches still reproduce the bug, proceed normally. Report inconclusive checks as blockers.
