# Combobox Implementation Patterns

## Table of Contents
- [Basic select (button trigger)](#basic-select-button-trigger)
- [Searchable select (input trigger)](#searchable-select-input-trigger)
- [Multi-select with pills](#multi-select-with-pills)
- [Options with groups](#options-with-groups)
- [Custom option rendering](#custom-option-rendering)
- [Clear button](#clear-button)
- [Form integration (hidden input)](#form-integration-hidden-input)
- [Highlight the current value on open](#highlight-the-current-value-on-open)
- [Creatable option](#creatable-option)
- [Async search](#async-search)
- [Free-text input with suggestions](#free-text-input-with-suggestions)
- [Button inside an option](#button-inside-an-option)
- [Suggestions for a textarea](#suggestions-for-a-textarea)
- [Custom styles](#custom-styles)
- [Virtualized list](#virtualized-list)
- [Custom form input](#custom-form-input)
- [Search inside the dropdown](#search-inside-the-dropdown)
- [Dropdown that fits the viewport](#dropdown-that-fits-the-viewport)
- [Nothing found message](#nothing-found-message)

---

## Basic select (button trigger)

```tsx
function CustomSelect({ data }: { data: string[] }) {
  const [value, setValue] = useState<string | null>(null);

  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  const options = data.map((item) => (
    <Combobox.Option value={item} key={item} active={item === value}>
      {item}
    </Combobox.Option>
  ));

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={(val) => {
        setValue(val);
        combobox.closeDropdown();
      }}
    >
      <Combobox.Target targetType="button">
        <InputBase
          component="button"
          type="button"
          pointer
          rightSection={<Combobox.Chevron />}
          rightSectionPointerEvents="none"
          onClick={() => combobox.toggleDropdown()}
        >
          {value || <Input.Placeholder>Pick value</Input.Placeholder>}
        </InputBase>
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>{options}</Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
```

---

## Searchable select (input trigger)

Input acts as both trigger and search field. Filter options based on the typed value.

```tsx
function SearchableSelect({ data }: { data: string[] }) {
  const [value, setValue] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
    onDropdownOpen: () => combobox.selectFirstOption(),
  });

  // When the input holds the label of the selected value, show the full list instead of filtering by it
  const shouldFilterOptions = data.every((item) => item !== search);
  const filtered = shouldFilterOptions
    ? data.filter((item) => item.toLowerCase().includes(search.toLowerCase().trim()))
    : data;

  const options = filtered.length > 0
    ? filtered.map((item) => (
        <Combobox.Option value={item} key={item}>{item}</Combobox.Option>
      ))
    : <Combobox.Empty>Nothing found</Combobox.Empty>;

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={(val) => {
        setValue(val);
        setSearch(val);
        combobox.closeDropdown();
      }}
    >
      <Combobox.Target>
        <InputBase
          rightSection={<Combobox.Chevron />}
          value={search}
          onChange={(e) => {
            combobox.openDropdown();
            combobox.updateSelectedOptionIndex();
            setSearch(e.currentTarget.value);
          }}
          onClick={() => combobox.openDropdown()}
          onFocus={() => combobox.openDropdown()}
          onBlur={() => {
            combobox.closeDropdown();
            setSearch(value || '');
          }}
          placeholder="Search value"
          rightSectionPointerEvents="none"
        />
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>{options}</Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
```

---

## Multi-select with pills

Use `Combobox.DropdownTarget` for the outer container and `Combobox.EventsTarget` around the text input inside it.

```tsx
function MultiSelect({ data }: { data: string[] }) {
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });
  const [search, setSearch] = useState('');
  const [value, setValue] = useState<string[]>([]);

  const handleValueSelect = (val: string) =>
    setValue((current) =>
      current.includes(val) ? current.filter((v) => v !== val) : [...current, val]
    );

  const handleValueRemove = (val: string) =>
    setValue((current) => current.filter((v) => v !== val));

  const options = data
    .filter((item) => item.toLowerCase().includes(search.trim().toLowerCase()))
    .map((item) => (
      <Combobox.Option value={item} key={item} active={value.includes(item)}>
        <Group gap="sm">
          {value.includes(item) ? <CheckIcon size={12} /> : null}
          <span>{item}</span>
        </Group>
      </Combobox.Option>
    ));

  const pills = value.map((item) => (
    <Pill key={item} withRemoveButton onRemove={() => handleValueRemove(item)}>
      {item}
    </Pill>
  ));

  return (
    <Combobox store={combobox} onOptionSubmit={handleValueSelect}>
      <Combobox.DropdownTarget>
        <PillsInput onClick={() => combobox.openDropdown()}>
          <Pill.Group>
            {pills}
            <Combobox.EventsTarget>
              <PillsInput.Field
                onFocus={() => combobox.openDropdown()}
                onBlur={() => combobox.closeDropdown()}
                value={search}
                placeholder="Search values"
                onChange={(e) => {
                  combobox.updateSelectedOptionIndex();
                  setSearch(e.currentTarget.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && search.length === 0) {
                    e.preventDefault();
                    handleValueRemove(value[value.length - 1]);
                  }
                }}
              />
            </Combobox.EventsTarget>
          </Pill.Group>
        </PillsInput>
      </Combobox.DropdownTarget>

      <Combobox.Dropdown>
        <Combobox.Options>
          {options.length > 0 ? options : <Combobox.Empty>Nothing found</Combobox.Empty>}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
```

---

## Options with groups

```tsx
const groups = data.map((group) => (
  <Combobox.Group label={group.group} key={group.group}>
    {group.items.map((item) => (
      <Combobox.Option value={item.value} key={item.value}>
        {item.label}
      </Combobox.Option>
    ))}
  </Combobox.Group>
));

// Inside Combobox.Dropdown:
<Combobox.Options>{groups}</Combobox.Options>
```

---

## Custom option rendering

Render any content inside `Combobox.Option`:

```tsx
const options = data.map((item) => (
  <Combobox.Option value={item.value} key={item.value}>
    <Group>
      <Avatar src={item.avatar} size="sm" />
      <div>
        <Text size="sm">{item.label}</Text>
        <Text size="xs">{item.email}</Text>
      </div>
    </Group>
  </Combobox.Option>
));
```

---

## Clear button

```tsx
const rightSection = value ? (
  <Combobox.ClearButton onClear={() => { setValue(null); setSearch(''); }} />
) : (
  <Combobox.Chevron />
);

<InputBase
  rightSection={rightSection}
  rightSectionPointerEvents={value ? 'all' : 'none'}
/>
```

For a button-like, read-only input target, keep the clear button inside its right section rather
than next to the field. Stop its click from reaching the target's dropdown toggle, and leave the
right section interactive only while the clear button is present:

```tsx
<Combobox.Target withAriaAttributes={false} withKeyboardNavigation={false}>
  <InputBase
    readOnly
    pointer
    value={value?.name ?? ''}
    placeholder="Pick an icon"
    onClick={() => combobox.toggleDropdown()}
    rightSection={value ? (
      <Input.ClearButton
        aria-label="Clear icon"
        onClick={(event) => {
          event.stopPropagation();
          setValue(null);
        }}
      />
    ) : <Combobox.Chevron />}
    rightSectionPointerEvents={value ? 'all' : 'none'}
  />
</Combobox.Target>
```

Make the read-only target keyboard-operable too: Enter, Space and Arrow Down open the dropdown;
Backspace and Delete may clear an existing value. The search inside the dropdown takes focus on
open. For an inset search field, `className` on `Combobox.Search` applies to its wrapper, while the
edge-to-edge margin, width and missing top border belong to `.mantine-Combobox-search` on the input.
Style that descendant with `width: 100%`, `margin: 0`, and a complete border and radius; keep the
search and style controls together without a separator.

---

## Form integration (hidden input)

```tsx
// Single value
<Combobox.HiddenInput value={value} name="framework" />

// Multiple values (joined by comma by default)
<Combobox.HiddenInput value={selectedValues} name="frameworks" valuesDivider="," />
```

---

## Highlight the current value on open

Mark the option that holds the value with `active`, then highlight it and scroll it into view when
the dropdown opens:

```tsx
const combobox = useCombobox({
  onDropdownClose: () => combobox.resetSelectedOption(),
  onDropdownOpen: () => {
    combobox.selectActiveOption(); // highlight
    combobox.updateSelectedOptionIndex('active', { scrollIntoView: true }); // scroll to it
  },
});

<Combobox.Option value={item} key={item} active={item === value}>
  <Group gap="xs">
    {item === value && <CheckIcon size={12} />}
    {item}
  </Group>
</Combobox.Option>
```

`updateSelectedOptionIndex('active')` alone does not show a highlight.

---

## Creatable option

Add a regular option with a reserved value and handle it in `onOptionSubmit`:

```tsx
const exactMatch = data.some((item) => item.toLowerCase() === search.trim().toLowerCase());

<Combobox
  store={combobox}
  onOptionSubmit={(val) => {
    if (val === '$create') {
      onCreate(search.trim());
    } else {
      onChange(val);
    }
    setSearch('');
  }}
>
  {/* target */}
  <Combobox.Dropdown>
    <Combobox.Options>
      {options}
      {!exactMatch && search.trim().length > 0 && (
        <Combobox.Option value="$create">+ Create "{search.trim()}"</Combobox.Option>
      )}
    </Combobox.Options>
  </Combobox.Dropdown>
</Combobox>
```

---

## Async search

Define `searchUsers` outside the component or stabilize it with `useCallback` so rendering results does not restart the request. Clear old options immediately and ignore late responses during the debounce. Highlight the first enabled result or Retry so Enter works without moving focus.

```tsx
const [search, setSearch] = useState('');
const query = search.trim();
const [debounced] = useDebouncedValue(query, 300);
const [retry, setRetry] = useState(0);
const [items, setItems] = useState<User[]>([]);
const [status, setStatus] = useState<'loading' | 'error' | 'done'>('done');

useEffect(() => {
  if (!query || query !== debounced) return;

  let current = true;
  setItems([]);
  setStatus('loading');
  searchUsers(query).then(
    (users) => {
      if (!current) return;
      setItems(users);
      setStatus('done');
    },
    () => current && setStatus('error')
  );
  return () => { current = false; };
}, [query, debounced, retry, searchUsers]);

useEffect(() => {
  if (combobox.dropdownOpened && (status === 'error' || (status === 'done' && items.length))) {
    combobox.selectFirstOption();
  } else {
    combobox.resetSelectedOption();
  }
}, [combobox, items, status]);

<Combobox
  store={combobox}
  onOptionSubmit={status === 'error' ? () => setRetry((n) => n + 1) : handleSubmit}
>
  <Combobox.Target>
    <TextInput
      label="User"
      placeholder="Search by name"
      value={search}
      rightSection={status === 'loading' ? <Loader size="xs" /> : null}
      onChange={(event) => {
        const next = event.currentTarget.value;
        setSearch(next);
        if (next.trim() !== query) {
          setItems([]);
          setStatus(next.trim() ? 'loading' : 'done');
        }
        if (next.trim()) combobox.openDropdown();
        else combobox.closeDropdown();
      }}
      onFocus={() => query && combobox.openDropdown()}
      onBlur={() => combobox.closeDropdown()}
    />
  </Combobox.Target>

  <Combobox.Dropdown hidden={!query || status === 'loading'}>
    <Combobox.Options>
      {status === 'error' ? (
        <Combobox.Option value="retry">Could not load users. Retry</Combobox.Option>
      ) : items.length === 0 ? (
        <Combobox.Empty>No users found</Combobox.Empty>
      ) : (
        items.map((user) => (
          <Combobox.Option value={user.id} key={user.id} disabled={!user.active}>
            {user.name}
          </Combobox.Option>
        ))
      )}
    </Combobox.Options>
  </Combobox.Dropdown>
</Combobox>
```

---

## Free-text input with suggestions

For a search box the user must be able to submit text that matches no option. Do not highlight
anything automatically; Enter with no highlighted option is not handled by Combobox, so handle it
in your own `onKeyDown`, which runs before the built-in handling:

```tsx
<Combobox store={combobox} onOptionSubmit={handleOptionSubmit}>
  <Combobox.Target>
    <TextInput
      value={query}
      onChange={(event) => {
        setQuery(event.currentTarget.value);
        combobox.resetSelectedOption(); // typing removes the highlight
        combobox.openDropdown();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && combobox.getSelectedOptionIndex() === -1) {
          onSearch(query);
          combobox.closeDropdown();
        }
      }}
      onFocus={() => combobox.openDropdown()}
      onBlur={() => combobox.closeDropdown()}
    />
  </Combobox.Target>

  <Combobox.Dropdown hidden={suggestions.length === 0 && query.trim() === ''}>
    <Combobox.Options>
      {suggestions}
      {query.trim() !== '' && <Combobox.Option value="$search">Search for "{query}"</Combobox.Option>}
    </Combobox.Options>
    <Combobox.Footer>↑↓ to navigate · ↵ to select · esc to close</Combobox.Footer>
  </Combobox.Dropdown>
</Combobox>
```

Unlike a select, do not restore the previous value on blur and do not call `selectFirstOption()`.

---

## Button inside an option

A button inside `Combobox.Option` (remove a recent item) must not submit the option or take focus:

```tsx
<Combobox.Option value={item} key={item}>
  <Group justify="space-between" wrap="nowrap">
    {item}
    <CloseButton
      size="sm"
      aria-label={`Remove ${item}`}
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onClick={(event) => {
        event.stopPropagation();
        onRemove(item);
      }}
    />
  </Group>
</Combobox.Option>
```

---

## Suggestions for a textarea

For @mentions or /commands the target is a `Textarea` and the dropdown opens from the text around
the caret, not from focus. Turn the built-in keyboard handling off so that arrows and Enter work
normally while the dropdown is closed:

```tsx
const combobox = useCombobox();
// trigger: { start, query } for the "@word" at the caret, or null. Compute it in onChange, onSelect and onClick.

useEffect(() => {
  if (trigger && matches.length > 0) {
    combobox.openDropdown();
    combobox.selectFirstOption(); // after the options render
  } else {
    combobox.closeDropdown();
  }
}, [trigger?.query, matches.length]);

<Combobox store={combobox} width={260} position="bottom-start" onOptionSubmit={insertMention}>
  <Combobox.Target withKeyboardNavigation={false}>
    <Textarea
      value={value}
      onChange={handleChange}
      onBlur={() => combobox.closeDropdown()}
      onKeyDown={(event) => {
        if (!combobox.dropdownOpened) {
          return;
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          combobox.selectNextOption();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          combobox.selectPreviousOption();
        } else if (event.key === 'Enter' || event.key === 'Tab') {
          event.preventDefault();
          combobox.clickSelectedOption();
        } else if (event.key === 'Escape') {
          combobox.closeDropdown();
        }
      }}
    />
  </Combobox.Target>
  <Combobox.Dropdown>
    <Combobox.Options>{options}</Combobox.Options>
  </Combobox.Dropdown>
</Combobox>
```

In `insertMention`, replace the text from `trigger.start` to the caret and restore the caret with
`setSelectionRange` after the value updates. Clicking an option keeps focus in the textarea.

---

## Custom styles

Style the dropdown with `classNames` and a CSS module. Default option rules have zero specificity,
so these classes override them without `!important`. See "Default styles" in api.md for what you
are overriding.

```tsx
<Combobox
  store={combobox}
  size="md"
  dropdownPadding={8}
  radius={12}
  shadow="lg"
  offset={6}
  transitionProps={{ transition: 'pop-top-left', duration: 150 }}
  classNames={{ options: classes.options, option: classes.option }}
>
  <Combobox.Target targetType="button">
    <InputBase component="button" type="button" pointer className={classes.trigger} rightSection={<Combobox.Chevron />}>
      {label}
    </InputBase>
  </Combobox.Target>
  {/* dropdown */}
</Combobox>
```

```css
.options {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.option {
  border-radius: 8px;

  &[data-combobox-selected] {
    background-color: var(--mantine-color-hover-strong);
    color: inherit;
  }

  /* option that holds the value */
  &[data-combobox-active] {
    background-color: var(--mantine-primary-color-light);
  }

  &[data-combobox-active][data-combobox-selected] {
    background-color: var(--mantine-primary-color-light-hover);
  }

  &[data-combobox-disabled] {
    opacity: 0.5;
  }
}

/* open state: the target element gets data-expanded */
.trigger [data-expanded] {
  border-color: var(--mantine-primary-color-filled);
}
```

---

## Virtualized list

For thousands of options render only the visible rows. Example with `@tanstack/react-virtual`:

```tsx
const ITEM_HEIGHT = 36;

function Demo({ data }: { data: { value: string; label: string }[] }) {
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(-1); // keyboard highlight
  const [activeOptionIndex, setActiveOptionIndex] = useState(-1); // option that holds the value
  const [value, setValue] = useState('');
  const [scrollParent, setScrollParent] = useState<HTMLDivElement | null>(null);

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => scrollParent,
    estimateSize: () => ITEM_HEIGHT,
    overscan: 5,
  });

  function revealIndex(index: number) {
    if (!scrollParent) return;
    const top = index * ITEM_HEIGHT;
    const bottom = top + ITEM_HEIGHT;
    if (top < scrollParent.scrollTop) {
      scrollParent.scrollTop = top;
    } else if (bottom > scrollParent.scrollTop + scrollParent.clientHeight) {
      scrollParent.scrollTop = bottom - scrollParent.clientHeight;
    }
  }

  const combobox = useVirtualizedCombobox({
    onDropdownOpen: () => {
      if (activeOptionIndex !== -1) {
        setSelectedOptionIndex(activeOptionIndex);
        requestAnimationFrame(() => revealIndex(activeOptionIndex));
      }
    },
    totalOptionsCount: data.length,
    getOptionId: (index) => `option-${data[index].value}`,
    selectedOptionIndex,
    activeOptionIndex,
    setSelectedOptionIndex: (index) => {
      setSelectedOptionIndex(index);
      if (index !== -1) {
        requestAnimationFrame(() => revealIndex(index));
      }
    },
    onSelectedOptionSubmit: handleSubmit,
  });

  function handleSubmit(index: number) {
    setValue(data[index].value);
    setActiveOptionIndex(index);
    combobox.closeDropdown();
    combobox.resetSelectedOption();
  }

  return (
    <Combobox store={combobox} width={320} resetSelectionOnOptionHover={false} keepMounted>
      <Combobox.Target targetType="button">
        <InputBase component="button" type="button" pointer onClick={() => combobox.toggleDropdown()}>
          {value || <Input.Placeholder>Pick a value</Input.Placeholder>}
        </InputBase>
      </Combobox.Target>
      <Combobox.Dropdown style={{ maxWidth: 'calc(100vw - 32px)' }}>
        <Combobox.ScrollArea
          mah={220}
          viewportProps={{ tabIndex: -1 }}
          viewportRef={setScrollParent}
          onMouseDown={(event) => event.preventDefault()}
        >
          <Combobox.Options>
            <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
              {virtualizer.getVirtualItems().map((row) => (
                <Combobox.Option
                  value={data[row.index].value}
                  key={data[row.index].value}
                  id={`option-${data[row.index].value}`}
                  active={row.index === activeOptionIndex}
                  selected={row.index === selectedOptionIndex}
                  onClick={() => handleSubmit(row.index)}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: row.size,
                    transform: `translateY(${row.start}px)`,
                  }}
                >
                  {data[row.index].label}
                </Combobox.Option>
              ))}
            </div>
          </Combobox.Options>
        </Combobox.ScrollArea>
      </Combobox.Dropdown>
    </Combobox>
  );
}
```

- `keepMounted` keeps the scroll element in the DOM so a selected value can be revealed when the dropdown opens.
- For a virtualized grid, calculate `top` and `bottom` from the cell's row index, row height and
  any grid padding. Compare those bounds with `viewport.scrollTop` and `viewport.clientHeight`;
  leave scroll position alone while the cell is visible. When it leaves below, scroll only enough
  to reveal that row at the bottom; when it leaves above, reveal it at the top. Do not rely on
  `scrollToIndex({ align: 'auto' })` for each arrow press: it can align every row at the top.
- For an icon grid with a recent section, build one keyboard index across recent and result cells.
  Render section headings as non-options inside the same virtualized `Combobox.ScrollArea` and
  include their heights in each row's scroll offset; `Home` starts at the first recent icon and
  Arrow Down crosses into results without losing the column. Keep recent cells borderless like
  result cells, and use an outline to mark the current value separately from keyboard highlight.
  A fixed-width desktop dropdown around 376px fits eight 40px cells with 4px gaps; scale columns
  down on narrow viewports rather than enlarging icons beyond 20px.
- Keep the `Combobox.ScrollArea` viewport mounted while showing an empty search result, otherwise
  clearing that query can restore an old virtualizer offset and lose the first highlight. A grid
  needs its own bounded width rather than `width="target"`; a numeric `width` and a dropdown
  `maxWidth` keep it usable on narrow screens.
- With search, filter the data first and pass the filtered length as `totalOptionsCount`. After the
  query changes, set `selectedOptionIndex` to `0` and reset the viewport's `scrollTop` to `0`.
- When the value can be set from outside, derive `activeOptionIndex` from the value
  (`data.findIndex(...)`) instead of storing it, so that opening scrolls to the right row.

---

## Custom form input

A select built on `Combobox` that works with `form.getInputProps` from `@mantine/form` accepts
`value`, `defaultValue`, `onChange`, `error`, `onFocus` and `onBlur`. Use `useUncontrolled` for the
value, and report blur only when focus leaves both the trigger and the dropdown search:

```tsx
function CountrySelect({ value, defaultValue, onChange, onFocus, onBlur, error, label, readOnly, ...others }: CountrySelectProps) {
  const [current, setCurrent] = useUncontrolled<string | null>({ value, defaultValue, finalValue: null, onChange });
  const combobox = useCombobox({
    onDropdownOpen: () => combobox.focusSearchInput(),
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  const isInside = (node: EventTarget | null) =>
    node !== null && (node === combobox.targetRef.current || node === combobox.searchRef.current);

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (!isInside(event.relatedTarget)) {
      onBlur?.(event);
    }
  };

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={(val) => {
        setCurrent(val);
        combobox.closeDropdown();
        combobox.focusTarget();
      }}
    >
      <Combobox.Target targetType="button">
        <InputBase
          component="button"
          type="button"
          pointer
          label={label}
          error={error}
          rightSection={<Combobox.Chevron />}
          onClick={() => !readOnly && combobox.toggleDropdown()}
          onFocus={onFocus}
          onBlur={handleBlur}
          {...others}
        >
          {current || <Input.Placeholder>Pick country</Input.Placeholder>}
        </InputBase>
      </Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Search value={search} onChange={handleSearchChange} onBlur={handleBlur} />
        <Combobox.Options>{options}</Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}

<CountrySelect label="Country" {...form.getInputProps('country')} />
```

Spread the remaining props onto the trigger: `getInputProps` also passes `data-path`, which
`form.getInputNode` uses to find and focus the field.

`useUncontrolled` subscribes the component to its form field, so it updates after
`form.setFieldValue` and `form.reset` and rerenders alone in the default uncontrolled form mode.

`Combobox.Target` can also wrap a small button inside the `leftSection` of a `TextInput` (a country
code picker in a phone input): the dropdown is positioned relative to that button.

---

## Search inside the dropdown

Button trigger with `Combobox.Search` in the dropdown. The button opens the dropdown with its own
`onClick` and the search input handles the keyboard, so `targetType="button"` is not needed here and
`withAriaAttributes={false}` keeps combobox ARIA attributes off the button. Focus the search input when the dropdown
opens and return focus to the target when it closes. Call `combobox.updateSelectedOptionIndex()`
whenever the options list changes, otherwise keyboard navigation keeps the old index.

```tsx
const [search, setSearch] = useState('');
const [value, setValue] = useState<string | null>(null);

const combobox = useCombobox({
  onDropdownClose: () => {
    combobox.resetSelectedOption();
    combobox.focusTarget();
    setSearch('');
  },
  onDropdownOpen: () => combobox.focusSearchInput(),
});

const options = data
  .filter((item) => item.toLowerCase().includes(search.toLowerCase().trim()))
  .map((item) => (
    <Combobox.Option value={item} key={item}>
      {item}
    </Combobox.Option>
  ));

<Combobox
  store={combobox}
  width={250}
  position="bottom-start"
  onOptionSubmit={(val) => {
    setValue(val);
    combobox.closeDropdown();
  }}
>
  <Combobox.Target withAriaAttributes={false}>
    <Button onClick={() => combobox.toggleDropdown()}>{value || 'Pick item'}</Button>
  </Combobox.Target>

  <Combobox.Dropdown>
    <Combobox.Search
      value={search}
      onChange={(event) => {
        combobox.updateSelectedOptionIndex();
        setSearch(event.currentTarget.value);
      }}
      placeholder="Search"
    />
    <Combobox.Options>
      {options.length > 0 ? options : <Combobox.Empty>Nothing found</Combobox.Empty>}
    </Combobox.Options>
  </Combobox.Dropdown>
</Combobox>
```

For extra controls, wrap one container around search, controls and options inside `<FocusTrap active={combobox.dropdownOpened}>`. Keep search mounted during loading. Use `onPointerDownCapture` and `onKeyDownCapture` to distinguish pointer changes from keyboard changes: refocus search only after a pointer change.

For default option markup use `ComboboxPopover` with `searchable`.

---

## Dropdown that fits the viewport

For long lists, let the dropdown take the available viewport height and scroll inside it:

```tsx
<Combobox store={combobox} floatingHeight="viewport" onOptionSubmit={handleSubmit}>
  <Combobox.Target>{/* ... */}</Combobox.Target>
  <Combobox.Dropdown>
    <Combobox.ScrollArea mah="var(--combobox-floating-options-max-height)" viewportProps={{ tabIndex: -1 }}>
      <Combobox.Options>{options}</Combobox.Options>
    </Combobox.ScrollArea>
  </Combobox.Dropdown>
</Combobox>
```

---

## Nothing found message

```tsx
<Combobox.Dropdown>
  <Combobox.Options>
    {filteredOptions.length > 0
      ? filteredOptions
      : <Combobox.Empty>Nothing found for "{search}"</Combobox.Empty>}
  </Combobox.Options>
</Combobox.Dropdown>
```
