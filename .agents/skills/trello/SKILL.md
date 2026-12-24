---
name: trello
description: Use to find, create, update or implement Mantine tasks and numbered tickets on Trello.
---

# Track work in Trello

Use the [Mantine board](https://trello.com/b/gVKkeDwD/mantine) via [Trello MCP](https://mcp.trello.com/v1). Report unavailable access. Resolve ARIs with `trelloReadBoard` (`get`), then `trelloReadList` (`list_by_board`) if `listsHasMore`. Follow pagination.

## Find a ticket

1. Search the number with `trelloSearch` (`search_cards`, board ARI in `boardIds`). Add `is:archived` for archived cards. On a miss use `trelloReadCard` (`list_by_board`, `filter: "all"`).
2. Confirm board and `idShort` or `/c/<shortLink>/<number>-<slug>` via `trelloReadCard` (`get`). Ask before editing if missing, ambiguous or inconsistent with the title.
3. Write by card ARI and read back changes. Check the board before retrying a timeout.

## Create a card

1. Find the open **AI tickets** list. Return an existing duplicate's URL instead of creating another.
2. `trelloWriteCard` (`create`): list ARI, short unnumbered `name`, `pos: "bottom"` (ordered batch: `1`, `2`, …). Put problem, expected behavior, reproduction, files, links and acceptance criteria in `desc`.
3. `trelloWriteCard` (`update`): prefix the title with Trello's assigned `#<number>`. Repair numbering on the same card. Verify list, title, description and open state. Return numbered title and URL. Stop here for filing.

## Implement a ticket

1. On request, read description, checklists, comments and relevant attachments. Confirm before resuming archived work.
2. Compare criteria with current code, reproduce defects, implement and run full [verification](../verify/SKILL.md).
3. Reread the card. Stop and report any changed requirements, incomplete work, failed checks or prior archiving.
4. Summarize results with `trelloWriteCard` (`add_comment`). Complete only verified items via `trelloWriteChecklist` (`update_item`).
5. After all applicable updates succeed, `trelloWriteCard` (`archive`). Confirm `closed: true`. Report URL, checks and status.
