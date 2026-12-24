---
name: mantine-ui
description: >
  Visual and component decisions for interfaces built with Mantine. Use this skill whenever you
  write or change UI with Mantine components, together with the task-specific skill (mantine-form,
  mantine-combobox, mantine-theming): (1) choosing the component for a piece of data (phone, date,
  period, amount, count, code), (2) button and action variants, icon-only actions, (3) text
  hierarchy, hints and placeholders, (4) cards, surfaces, fieldsets, backgrounds and nesting,
  (5) lists of repeated rows with add/remove actions, (6) icons, badges, sizes and spacing,
  (7) modals and drawers, or (8) reviewing generated UI for consistency with the Mantine look.
---

# Design a Mantine 10 interface

Read the linked topic and component notes for the parts you are building. Use Mantine props and the theme before writing CSS.

## Choose the component

- **[Actions](references/components/button.md):** One filled primary action per view. Use `variant="default"` for other buttons and [icon actions](references/components/action-icon.md). Give each icon button an accessible name. Use an [ActionBar](references/components/action-bar.md) for selection or unsaved changes.
- **[Visual hierarchy](references/visual.md):** Important [text](references/components/text.md) uses `var(--mantine-color-bright)` and outweighs labels, even in dialogs. Hints use `sm` or `xs`, never `c="dimmed"`. Keep dates, times and values with units on one line. Align trailing values.
- **Color:** Use primary plus meaningful status or category colors. Warnings yellow, errors red. Mark selection with a check, border or filled color. Avoid `light` and `subtle` variants and their CSS variables on all components.
- **Surfaces:** White page and regions in light mode. Use bordered [Paper](references/components/surface.md), `--mantine-color-border` and `Divider`. Check the same boundaries and highlights in dark mode. Reserve space with [Skeleton](references/components/skeleton.md) during loading.
- **Data:** [Badge](references/components/badge.md) for status or count, `Stat` for metrics, [ThemeIcon](references/components/theme-icon.md) for categories, `Avatar` with initials for people. Segment [RingProgress](references/components/ring-progress.md) for small totals. Use `DataGrid` for interactive records.
- **[Layout](references/layout.md):** Use `NavLink variant="rail"` for app navigation and `Input component="button"` for a search trigger. Scroll regions with `ScrollArea`, not the page horizontally. Inside fixed bars set `floatingStrategy="fixed"` on dropdowns. Check [modals and drawers](references/components/modal.md) retain content through [exit transitions](references/components/transitions.md).

## Build the form

Follow [form layout](references/forms.md) and [input selection](references/components/inputs.md). Use a red asterisk for required fields, no optional marker and helpful placeholders. Validate on submit; let users submit to see [errors](references/components/alert.md).

- [NumberInput](references/components/number-input.md): `controlsPosition="sides"` for small counts, `hideControls` for typed amounts.
- [Select](references/components/select.md) for long lists, [radio or segmented controls](references/components/radio.md) for short choices. Use [PhoneInput](references/components/phone-input.md) for phone numbers and [date pickers](references/components/date-pickers.md) for dates and periods.
- Choose [Textarea](references/components/textarea.md) for plain text, [RichTextEditor](references/components/rich-text-editor.md) for formatted content and [Dropzone](references/components/dropzone.md) for files.
- Match sizes and descriptions across each row. Trigger an error: neighboring controls must stay aligned. Keep related fields closer than groups, `xl` between sections. Use [Fieldset](references/components/fieldset.md) for a group, never a pair.
- [Repeated rows](references/forms.md#lists-of-rows) form a grid with one `Input.Label labelElement="div"` per column and an `aria-label` on each input.

## Before you hand back

1. Check [code](references/code.md): one CSS module per component, theme spacing, no redundant defaults. Use `hiddenFrom`/`visibleFrom` instead of overriding root layout. Make demo dates relative to today and verify image fallbacks.
2. From the project root run `node "${CLAUDE_SKILL_DIR}/scripts/check.mjs" src`. `${CLAUDE_SKILL_DIR}` is this skill's folder. Fix errors and applicable warnings, then rerun.
3. Complete the [visual review](references/review.md) separately from interaction tests. Capture every section and state in light and dark schemes, including 390px wide. Use a fresh reviewer when available. Fix issues and recapture affected states.
