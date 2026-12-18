---
name: sync-versions
description: Use to sync Mantine's versions.ts with GitHub releases, add missing patches, correct dates or update changelog links.
---

# Sync published versions

Preview from the root with authenticated `gh`:

```bash
python3 .agents/skills/sync-versions/scripts/sync_versions.py --dry-run
```

For updates, rerun without `--dry-run`. Check `packages/@mantinex/mantine-meta/src/versions.ts`:

- Stable v7+ releases newest first, published dates, older majors on `vX.mantine.dev`.
- Unreleased placeholders and pre-v7 history intact.

[Verify](../verify/SKILL.md) edits and report discrepancies. [Commit](../commit/SKILL.md) only on request: `[mantine.dev] Update versions list`.
