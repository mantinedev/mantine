# Look for regressions

Use the sections that match the diff. For each changed assumption, find a case where the old behavior was correct. Run it before and after the change. Test the public component, not a copy of its logic.

## State and lifecycle

- Try controlled and uncontrolled values. Have a parent reject, delay or normalize an update. Rerender with fresh inline data and with reordered data. Confirm the test updates the same instance and check callback counts, order and payloads.
- Change props during an interaction. For example, lower a slider's maximum during a drag, then release without moving. Compare the thumb, submitted value and `onChangeEnd`.
- Remove a supplied prop after mount. Hide and reveal with `Activity`, then unmount and remount. Check stable IDs, refs, subscriptions and late timers. Try a second instance and a target that appears late or changes.
- Render on the server, hydrate in a browser and check the first consumer effect as well as the final DOM. Check hydration warnings, IDs and label associations.

## Keyboard, focus and overlays

- Reverse the nesting: a Popover inside a Modal, then a Modal inside a Popover. Try portals on and off, `keepMounted` and `closeOnEscape={false}`. Press Escape once, check which `onClose` fired, then reopen. Did a dismissed layer return?
- Try pointer input, `Tab` and `Shift+Tab`. Check where focus returns if the trigger disappears. Preserve a consumer's `preventDefault()`, explicit focus destination or partial text selection.
- Compare `disabled`, `data-disabled` and `readOnly`. Test navigation separately from activation with `Enter`, `Space` and clicks. Include polymorphic elements and submenus.
- Put an action inside a clickable row or a form. Check which handlers run when the event bubbles, then try `stopPropagation()` and `preventDefault()` separately. Watch for double activation or an unintended submit.
- Open a Select in a form, filter, close and reopen. Try a controlled search that trims spaces. Compare the highlight, `aria-activedescendant`, the option committed by `Enter` and the form submit count. Also test a custom Combobox that retains selection instead of resetting it.

## Inputs and forms

- Compare typing, pasting, overwriting a selection and editing a full value. Check the caret and focus after each step. After pasting a complete national phone number, type one more digit. Did the first digit disappear?
- Overwrite February 2027 with a leap date in 2028. Change the field order so the year precedes the month. Try a custom separator and unrelated punctuation. Check visible text, `onChange` and `FormData` after blur.
- Reorder a list, edit an unrelated field and restore individual rows. Check dirty state, errors and submitted values for both the list and its children. Try empty, zero, `false`, invalid and boundary inputs.

## Public APIs and layout

- Follow a shared hook or utility into another consumer. Compile an existing consumer and exercise it at runtime. Check inferred generics, omitted props and explicit `undefined`. For exported contexts, test both a real provider with a child and an existing custom provider.
- Check accessible names and relationships in the rendered DOM. Verify that every referenced ID points to the intended element after updates.
- Test both directions, including `dir="ltr"` inside an RTL page. Measure at narrow and wide breakpoints, fractional zoom and extreme dimensions. For example, try a safe-area inset taller than the footer and scroll to the last item.
