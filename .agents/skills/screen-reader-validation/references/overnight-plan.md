# Mantine overnight screen reader audit plan

Audit [107 interactive targets in 30 groups](batches.md#audit-queue). Start with shared focus and selection behavior so fixes benefit later audits. Test each component separately, even when it shares an implementation with another target.

**Budget:** aim for 3–5 groups per 10-hour night, or roughly 6–10 nights. Recalculate after the first night using completed groups, time spent on fixes and the number of VoiceOver retries. Split large targets such as DataGrid or Schedule by interaction mode when needed.

## First night

| Order | Targets | What to confirm |
| --- | --- | --- |
| 1 | Select | Finish the pending VoiceOver replay using the retained `SelectVoiceOver.story.tsx`. Check clearing, async reordering, popup state, status messages and external labels. |
| 2 | FocusTrap, Modal, Drawer, ModalsProvider | Initial focus, containment, nested dismissal and return to the trigger. Test the provider's default focus trap explicitly because Storybook overrides it. |
| 3 | Popover, HoverCard, Tooltip | Keyboard access, trigger relationships, portaled content and Escape. |
| 4 | Menu, Menubar | Submenus, typeahead, checked items and focus after dismissal. |
| 5 | Combobox, Autocomplete, ComboboxPopover | Start only if time permits. Check editable and button targets, async results and virtual options. Recheck Select after shared fixes. |

On subsequent nights, resume incomplete work first. Continue through [shared focus and selection](batches.md#first-shared-focus-and-selection), [specialized workflows](batches.md#next-specialized-workflows) and [other composite interactions](batches.md#then-other-composite-interactions) in queue order.

## Why the whole queue needs several nights

Select used 13 stories and 22 routes. Its VoiceOver baseline took about 13 minutes. A full headless replay took 2.5 minutes for 165 states in each of WebKit and Chromium. At that pace, two passes of each take about 31 minutes before research, implementation, tests and review. Allow another 30–90 minutes for that work on a comparable target. The final VoiceOver duration and engineering allowance are estimates.

## Run a 10-hour session

Before starting, agree on the targets, autonomous fixes and exact desktop window with a time zone. Keep the Mac awake and unlocked with notifications silenced. Follow the [batch instructions](batches.md#coordinate-one-batch) to enforce the same `MANTINE_VO_UNTIL` cutoff on every VoiceOver command, including `doctor`.

| Elapsed time | Work |
| --- | --- |
| Hours 0–2 | Subagents research expected behavior and prepare stories and routes. The coordinator checks them headlessly and records Safari VoiceOver baselines before edits. |
| Hours 2–7 | Fix confirmed defects in separate files, add regression tests and run checks. Give each shared primitive one owner. Defer changes that alter appearance or require significant public API changes. |
| Hours 7–9 | Freeze edits for [parallel review](../../parallel-review/SKILL.md), resolve findings, then replay failing routes and the full headless matrix. Run final VoiceOver checks only after headless checks pass. |
| Hour 9–10 | Reserve time for retries, verification, cleanup and the morning report. Stop desktop input at the agreed cutoff or on interruption. |

These are planning checkpoints. Use measured baseline times to reserve enough time for final runs. Reduce scope before dropping any [validation step](../SKILL.md#1-research-and-build-stories). Only the coordinator runs browsers, VoiceOver, heavy checks and review.

## Morning report

For each target, record **passed**, **fixed and revalidated**, **unresolved**, **blocked** or **unstarted**. Include expected and observed behavior, reproduction commands, review findings and any missing evidence. Headless results alone cannot confirm speech. Remove only generated fixtures for completed checks. For unfinished work, keep the fixtures and give the next command to resume.
