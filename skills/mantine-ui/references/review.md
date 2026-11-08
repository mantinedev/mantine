# Review pass

The checker finds what can be read from the code. Everything else shows only on the rendered
page: a line that jumps, an input pushed down by a description, a card that disappears in the
dark scheme. Checking that features work does not find these. This pass looks at the page only
for how it looks, after the code is done and the checker is clean.

## 1. Capture every state

Start the dev server and take screenshots (Playwright or the browser tools you have) of:

- every section of every page, at 1440×900 and at 390×844;
- the light and the dark color scheme (set `localStorage['mantine-color-scheme-value']` to
  `light` or `dark` before loading, or emulate `prefers-color-scheme` when the provider uses
  `defaultColorScheme="auto"`);
- every overlay open: each modal, drawer, menu, popover and the mobile navigation, and the
  screen after using each action inside them;
- every state a form can be in: empty, filled, after submitting it empty (errors), after
  success, and once for each option of a select or switch that changes the fields;
- hover on cards and rows, and keyboard focus on one control of each kind.

Name the files so a reviewer can tell what they show (`checkout-team-dark-390.png`).

## 2. Review with fresh eyes

If you can start a subagent, give it the screenshots and the checklist below and nothing else:
not the code, not the prompt, not your summary. Ask it to list every problem it sees with the
screenshot name and the place on the page. Without subagents, review the screenshots yourself
one checklist item at a time; do not look at them for "does it work".

## 3. Fix and repeat

Fix every problem in the code, run the checker again, take new screenshots of what changed,
and review them again. Stop when a pass finds nothing.

## Checklist

1. **Edges line up.** Inputs, buttons and labels in one row share top edges and heights, in
   every state of the form (a description that appears for one option pushes its input down).
   Header items are centered on one line. The left and right gutters are equal on phones.
2. **One look per kind.** All status words are `Badge`s of one style and case. Sibling cards
   use the same title style, alignment and spacing (three venue cards, three sponsor tiers).
3. **Lines are continuous.** A separator is one line at one height, never two pieces that
   step. Neighboring boxes have the same border color.
4. **Hierarchy holds.** Page title > section titles > dialog titles > field labels > body text
   > secondary text. No label is heavier than the title above it (a regular-weight `Modal`
   title over semibold labels). Text inside a ring, a badge or a tile fits inside it.
5. **Dark scheme keeps emphasis.** Every element highlighted in the light scheme still stands
   out in the dark one; nothing turns black on dark, loses its border or sinks below the page.
6. **Light scheme is white.** No gray page or region backgrounds, no yellow text or icons.
7. **Nothing wraps badly.** Dates, times, prices and counts stay on one line; buttons and badges
   never wrap; no separator or icon starts a line on its own; headings break into even lines.
8. **Phones work.** Nothing scrolls the page sideways, the menu opens and closes, sticky bars
   never cover the content they belong to, dialogs fit or go full screen.
9. **Forms follow the form rules.** No row mixes inputs with and without a description; no
   "optional" markers; small counts have − and + buttons; fieldsets only around groups; column
   captions of repeated rows are `Input.Label`s; an empty submit shows errors at the fields.
10. **Images load.** Every photo loads; a missing photo shows the placeholder (initials).
11. **Data looks current.** Dates and countdowns are relative to today: upcoming events are in
    the future, recent activity is recent.
12. **Variants follow the rules.** One filled primary action per view; no light or subtle tints
    on buttons, badges, navigation or selected items.
13. **Overlays close behind their actions.** Use every button inside every popover and menu:
    nothing stays open on top of the modal, page or lesson the action opened.
14. **Hover and focus are calm.** Input-like triggers keep their border color on hover; focus
    rings are visible and not cut off.
15. **The theme shows.** Fonts, radius, colors and the page style of the theme or preset are
    applied everywhere, including overlays and form controls.
