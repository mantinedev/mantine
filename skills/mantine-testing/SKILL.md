---
name: mantine-testing
description: >
  Write and run component tests for interfaces built with Mantine (React Testing Library,
  user-event, jsdom with vitest or jest). Use this skill whenever a task asks for tests of a
  Mantine component or form, or when existing tests of Mantine UI fail in jsdom: (1) render
  setup and jsdom stubs, (2) how to interact with Mantine inputs in tests (selects, number
  inputs, date pickers, phone input, checkboxes, segmented controls), (3) modals, drawers,
  notifications and other portals, (4) drag and drop with dnd-kit, (5) forms built with
  @mantine/form, (6) fake timers and async validation, or (7) test structure and naming.
---

# Test Mantine 10 components

1. Follow the project's [Jest or Vitest setup](references/setup.md). Share a React Testing Library render helper with `<MantineProvider env="test">` and install missing jsdom stubs once.
2. Name each test for [one observable behavior](references/structure.md). Share actions through helpers, not mutable setup state. Use `userEvent.setup()` per test and await each interaction. Reserve `fireEvent` for unsupported events.
3. Query by role and accessible name, label or text. Avoid class selectors. Use a test ID only if no accessible query fits.
4. Assert outcomes, not snapshots or internal state. Break the behavior: the test should fail. Run without watch mode. Fix warnings at their source; never mock the console.

## Choose the interaction

- **[Inputs](references/inputs.md):** Distinguish displayed labels from submitted values. Blur a number input to clamp. With no matching media query, a default date picker opens a drawer: select a date, press Save, then check the field.
- **[Overlays](references/overlays.md):** Query with `screen`, then `within(screen.getByRole('dialog'))`. Test mode renders `OptionalPortal` children inline and skips transitions. Use `env="default"` to test actual portal placement. Mount `Notifications` explicitly and call `notifications.clean()` after each test.
- **[Forms](references/forms.md):** Submit invalid data, check the message and promised focus. Test conditional fields and exact submitted values. Await async results with `findBy` or `waitFor`.
- **[Drag and drop](references/drag-and-drop.md):** Use the keyboard sensor and verify the new order. Test pointer geometry in a browser.

Freeze only the date when possible. With fake timers, pass the runner's `advanceTimersByTime` as `advanceTimers` to `userEvent.setup`. Restore real timers in `afterEach`. See [runner equivalents](references/setup.md#runners).
