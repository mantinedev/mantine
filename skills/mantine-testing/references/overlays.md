# Overlays

Query overlays with `screen` and scope with `within`. `env="test"` renders `OptionalPortal` children inline. To verify a portal, use `env="default"` and check the overlay is inside its target and outside the render container.

## Modals and drawers (`useModal`, `useDrawer`, `Modal`)

```tsx
await user.click(screen.getByRole('button', { name: 'Add field' }));
const dialog = screen.getByRole('dialog');
expect(within(dialog).getByRole('heading', { name: 'Add field' })).toBeInTheDocument();

await user.type(within(dialog).getByLabelText('Label'), 'Title');
await user.click(within(dialog).getByRole('button', { name: 'Save field' }));
expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
```

- With `env="test"` the dialog is in the DOM right after the click; no `findBy` needed for
  opening, but use `waitFor`/`findBy` for closing when the close follows an async submit.
- Query the close button by its accessible name, e.g. `closeButtonProps={{ 'aria-label': 'Close' }}`.
- Test `await user.keyboard('{Escape}')` or click the modal overlay when outside clicks should close the dialog.
- A modal rendered with `useModal` needs no `Modal.Outlet` in tests; the provider renders it.
- A close blocked by `useModalCloseGuard` keeps the dialog in the DOM right after Escape or the
  close button click; a guard that resolves asynchronously closes later, so `waitFor` the dialog
  to disappear. `modal.close()` is never guarded.
- Focus: after close, the element that opened the modal has focus — assert it when the component
  promises it.

## Notifications

Render `<Notifications />` next to the component under test (the provider does not render it):

```tsx
render(
  <>
    <Notifications />
    <JobApplicationForm />
  </>
);
await user.click(screen.getByRole('button', { name: 'Submit application' }));
expect(await screen.findByText('Application submitted')).toBeInTheDocument();
```

`notifications.clean()` in `afterEach`, otherwise a notification from one test shows up in the
next. A notification with `autoClose: false` stays until closed.

## Popovers, menus, tooltips, hover cards

- Click the target. Query `dialog` for `Popover`, `menu` and `menuitem` for `Menu`.
- `Tooltip`: `await user.hover(target)` then `await screen.findByRole('tooltip')`. A configured open delay still applies.
- `Combobox`-based inputs (`Select`, `Autocomplete`): options are `role="option"` inside a
  `listbox`; `aria-selected` marks the active one.
