# Code

How the code is written so that it keeps the theme and the layout.

### Styles live in CSS modules, one per component

A `style={{ … }}` attribute, more than two style props on one element, or layout props on
wrappers (`style={{ flex: 1, minWidth: 0 }}`) mean the element needs a class in
`<Component>.module.css`. A component with a CSS module (or a test file) lives in its own
folder, `TransferOwnership/TransferOwnership.tsx` next to `TransferOwnership.module.css`, not as
two files in a flat list. One stylesheet shared by several components is not used. Style props
are for one-off spacing (`mt="md"`, `gap="sm"`), not for layout.

### Show and hide with hiddenFrom and visibleFrom

A component that appears only on some screen sizes (a `Burger` on phones, desktop navigation
links, a room switch) gets `hiddenFrom="sm"` or `visibleFrom="sm"`; every Mantine component and
`Box` take these props. Never set `display` on a Mantine component through a class: it replaces
the component's own `display`, and a `Burger` set to `inline-flex` draws its lines at the top.
Parts set through `classNames` (a label hidden on phones) are fine.

### Responsive overrides come after the base rule

A `@media` block placed before the declaration it overrides loses to it (same specificity, later
wins), so the grid never stacks. Nest the media query inside the rule or put it after. When the
caption row of a grid of inputs is hidden on phones, every stacked input gets its own visible
label.

### Only global CSS variables outside the component that defines them

`--mantine-*` tokens are global; `--input-height-sm`, `--input-fz`, `--button-height` and other
component variables exist only inside that component's root. Used in a layout rule
(`grid-template-columns: … var(--input-height-sm)`) they are undefined, the whole declaration is
dropped and the layout collapses silently. Write the value (`36px` for an `sm` input) or use
`auto`.

### No props that repeat the default

`radius="md"` on `ThemeIcon`, `Button`, `Surface` and inputs, `size="sm"` on inputs,
`variant="filled"` on `Button` and `Badge`, `wrap="wrap"` on `Group` are defaults since 9.0:
leave them out.

### One `Text` per line of text

Mixed styles inside a line use `span` children only when the semantics differ (a `code`-like key
next to a label); two lines are two `Text` elements with a class on the wrapper, not nested
`Text` with `inherit`.

### Spacing

Spacing uses theme values (`gap="sm"`, `mt="md"`), never pixel literals in props, except the
`gap={6}` between grouped icon actions.

### Persisted state must hydrate consistently

In an SSR-rendered component whose markup depends on `useLocalStorage`, keep the default
`getInitialValueInEffect: true`. Setting it to `false` reads storage on the first client render,
which differs from the server when a value was saved. Check a reload with populated storage, not
only a fresh visit.

### Mock data is relative to today

Dates in hard-coded data (an event, orders, deadlines, the target of a countdown) are computed
from `new Date()` when the page loads, so the demo never expires and an upcoming event never
shows as past. Keep the facts consistent: an event on a Saturday stays on a Saturday, and every
date in the text comes from the same value. Fixed dates are only for things that never move (a
founding year, previous editions).
