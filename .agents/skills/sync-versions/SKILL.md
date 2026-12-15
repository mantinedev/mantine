---
name: sync-versions
description: Use to sync Mantine's versions.ts with GitHub releases, add missing patches, correct dates or update changelog links.
---

# Sync published versions

From the repository root, use an authenticated `gh` session to preview changes:

```bash
python3 .agents/skills/sync-versions/scripts/sync_versions.py --dry-run
```

Stop here for a preview. Otherwise, rerun without `--dry-run` and inspect `packages/@mantinex/mantine-meta/src/versions.ts`.

- Include stable GitHub releases from v7 onward. Check publication dates, newest-first ordering and links to older majors on `vX.mantine.dev`.
- Preserve unreleased placeholders and pre-v7 history. Report any discrepancy before committing.
- Run [verify](../verify/SKILL.md) for changes. Only [commit](../commit/SKILL.md) when asked, using `[mantine.dev] Update versions list`.
