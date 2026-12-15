---
name: trello
description: Use to find, create, update or implement Mantine tasks and numbered tickets on Trello.
---

# Track work in Trello

Use the [Mantine board](https://trello.com/b/gVKkeDwD/mantine) for all work tracking. Connect through the [official Trello MCP](https://mcp.trello.com/v1). If it is unavailable, report the blocker.

Get the board and list ARIs with `trelloReadBoard` (`get`). If `listsHasMore` is true, page through `trelloReadList` (`list_by_board`).

## Find a ticket

1. Use `trelloSearch` (`search_cards`) with the board ARI in `boardIds`. Search for the ticket number, e.g. `2801`. Add `is:archived` for archived cards.
2. If search misses a card, page through `trelloReadCard` (`list_by_board`, `filter: "all"`).
3. Confirm the board and number with `trelloReadCard` (`get`). Use `idShort` or the number in `/c/<shortLink>/<number>-<slug>`. A mention in the title or description alone is not a match.
4. If the number is missing, ambiguous or conflicts with the title, ask before making changes. Use the returned card ARI for writes and read back the result.

## Create a card

1. Find the open **AI tickets** list. Check for duplicates and link an existing card if it already covers the request.
2. Write a short title, such as `Button: Fix loading indicator alignment`. Describe the problem, expected behavior and acceptance criteria. Include relevant files, links and reproduction steps.
3. Use `trelloWriteCard` (`create`) with the list ARI, unnumbered `name`, `desc` and `pos: "bottom"`. For an ordered batch, use positions `1`, `2`, `3`, etc.
4. Read the assigned number and use `trelloWriteCard` (`update`) to set `#<number> <title>`. Verify the list, title, description and open state. Return the number, title and URL.

If a write times out, check the board before retrying. Repair the same card if numbering fails. Filing a ticket ends here.

## Implement a ticket

Only follow these steps when asked to work on a ticket.

1. Read the description, checklists, comments and relevant attachments. Follow pagination for truncated results. Confirm before resuming work on an archived card.
2. Check the acceptance criteria against the current code. Reproduce reported defects and implement the requested behavior.
3. Run full [verification](../verify/SKILL.md). Recheck the card for changed requirements. Leave it open if work or required checks are incomplete. If someone already archived it, stop and report its status.
4. Summarize the outcome and checks with `trelloWriteCard` (`add_comment`). Mark only verified checklist items complete with `trelloWriteChecklist` (`update_item`).
5. After the updates succeed, archive the card with `trelloWriteCard` (`archive`). Confirm `closed: true` and report the card link, results and archive status.
