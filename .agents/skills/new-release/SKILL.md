---
name: new-release
description: Use to start a Mantine minor or major release on GitHub, including its branch, changelog, navigation and version metadata.
---

# Start a Mantine release

Take a version like `10.1.0`. Require `X.Y.0`. Use `X.Y` for the branch, `X-Y-0` for the slug and all digits without dots for the key (`Changelog1010`).

## Create the branch

1. Confirm a clean checkout at the intended starting commit. Check `git remote get-url --all origin` and `git remote get-url --push --all origin`. Require every URL to point to `github.com/mantinedev/mantine`.
2. Fetch `origin` and check for an existing local or GitHub branch, changelog, metadata key or version entry. Stop on a collision.
3. Run `git switch -c X.Y`. Set `branch.X.Y.remote` and `branch.X.Y.pushRemote` to `origin` and `branch.X.Y.merge` to `refs/heads/X.Y` with `git config --local`.

## Prepare the changelog

Follow [write-documentation](../write-documentation/SKILL.md). Use the date of the first `allVersions` entry in `packages/@mantinex/mantine-meta/src/versions.ts` as a placeholder.

- **Page:** Create `apps/mantine.dev/src/pages/changelog/X-Y-0.mdx`. Copy the previous page's `Layout` and `MDX_DATA` imports, `export default Layout(MDX_DATA.Changelog…)` with the new key, and the support section through `<SponsorButton />`.
- **Metadata:** In `apps/mantine.dev/src/mdx/data/mdx-meta-data.ts`, append the new key after the latest changelog. Set `title` to `Version vX.Y.0`, `slug` to `/changelog/X-Y-0`, `release` to `https://github.com/mantinedev/mantine/releases/tag/X.Y.0` and `searchTags` to `X-Y-0, KEYDIGITS`. Use an ordinal day in `date`, e.g. `February 9th, 2027`.
- **Navigation:** In `apps/mantine.dev/src/mdx/mdx-nav-data.ts`, prepend `MDX_DATA.Changelog…` to the Changelog pages in `GETTING_STARTED_PAGES_GROUP`.
- **Versions:** Prepend the new version to `allVersions` with the original date format, the release URL in `github`, `https://mantine.dev/changelog/X-Y-0` in `link` and `patches: []`.

Run [verify](../verify/SKILL.md). Report the branch and placeholder date. Only [commit](../commit/SKILL.md) or push when requested. Use `[mantine.dev] Initialize X.Y.0 release changelog` and `git push -u origin X.Y` respectively. Publishing the release is a separate task.
