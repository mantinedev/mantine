---
name: new-release
description: Use to start a Mantine minor or major release on GitHub, including its branch, changelog, navigation and version metadata.
---

# Start a Mantine release

Require `X.Y.0`: `10.1.0` → branch `10.1`, slug `10-1-0`, key `Changelog1010`.

## Create the branch

1. Require a clean starting commit. Check `git remote get-url --all origin` and `git remote get-url --push --all origin` list only `github.com/mantinedev/mantine` URLs.
2. Fetch `origin`. Stop on existing local or remote branch, page, key or version.
3. Run `git switch -c X.Y`. Under `branch.X.Y`, set `remote` and `pushRemote` to `origin`, `merge` to `refs/heads/X.Y` via `git config --local`.

## Prepare the changelog

Follow [write-documentation](../write-documentation/SKILL.md). Use the first `allVersions` date as a placeholder. Mirror the latest release in four places:

- `apps/mantine.dev/src/pages/changelog/X-Y-0.mdx`: copy imports, `Layout(MDX_DATA.Changelog…)` export with new key and support section through `<SponsorButton />` only.
- `apps/mantine.dev/src/mdx/data/mdx-meta-data.ts`: append after latest changelog. Set `Version vX.Y.0`, `/changelog/X-Y-0`, `https://github.com/mantinedev/mantine/releases/tag/X.Y.0`, ordinal date and `searchTags: 'X-Y-0, KEYDIGITS'`.
- `apps/mantine.dev/src/mdx/mdx-nav-data.ts`: prepend to Changelog pages in `GETTING_STARTED_PAGES_GROUP`.
- `packages/@mantinex/mantine-meta/src/versions.ts`: prepend to `allVersions` with original date format, release URL, `https://mantine.dev/changelog/X-Y-0` and `patches: []`.

[Verify](../verify/SKILL.md) and report branch and placeholder date. Only on request, [commit](../commit/SKILL.md) as `[mantine.dev] Initialize X.Y.0 release changelog` or `git push -u origin X.Y`. Do not publish a release.
