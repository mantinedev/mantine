# Look for regressions

For each changed assumption, replay a working case through the public API before and after the change. Choose relevant checks below.

## State and lifecycle

- Try controlled and uncontrolled updates. Reject, delay or normalize in the parent. Rerender the same instance with fresh or reordered data. Compare callback counts, order and payloads.
- Lower a slider's maximum mid-drag. Release without moving. Compare thumb, submitted value and `onChangeEnd`.
- Remove a supplied prop, hide/reveal with `Activity`, then remount. Check IDs, refs, subscriptions and late timers. Try two instances and late or replaced targets.
- Hydrate server output in a browser. Check warnings, IDs and label associations at the first consumer effect and in the final DOM.

## Keyboard, focus and overlays

- Nest Popover and Modal both ways. Toggle portals, `keepMounted` and `closeOnEscape`. Press Escape once: which `onClose` fired? Reopen and check for dismissed layers.
- Try pointer, `Tab` and `Shift+Tab`. Remove the trigger before focus returns. Respect `preventDefault()`, explicit focus and partial selections.
- Compare `disabled`, `data-disabled` and `readOnly` on polymorphic elements and submenus. Check navigation separately from `Enter`, `Space` and click activation.
- In a clickable row or form, compare bubbling, `stopPropagation()` and `preventDefault()`. Count activations and submits.
- Filter Select with a controlled search that trims spaces. Close and reopen. Compare highlight, `aria-activedescendant`, `Enter` selection and submit count. Repeat with a custom Combobox retaining selection.

## Inputs and forms

- Check caret and focus after typing, pasting, overwriting selections and editing full values. Paste a complete national phone number, then type another digit. Did the first disappear?
- Overwrite February 2027 with February 29, 2028. Try year-first fields, custom separators and stray punctuation. Compare text, `onChange` and `FormData` after blur.
- Reorder rows, edit another field and restore individual rows. Compare list and child dirty state, errors and submission. Try empty, zero, `false`, invalid and boundary inputs.

## Public APIs and layout

- Compile and run a second consumer of shared logic. Check inferred generics, omitted props and explicit `undefined`. Test exported contexts with real children and existing custom providers.
- Recheck accessible names and referenced IDs after DOM updates.
- Measure both directions, including `dir="ltr"` inside RTL, narrow and wide breakpoints, fractional zoom and extreme sizes. With a safe-area inset taller than the footer, can you scroll to the last item?
