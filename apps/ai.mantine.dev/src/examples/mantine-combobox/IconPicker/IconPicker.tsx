import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  Button,
  Combobox,
  FocusTrap,
  Input,
  InputBase,
  Loader,
  SegmentedControl,
  Stack,
  Text,
  Title,
  useVirtualizedCombobox,
} from '@mantine/core';
import { createGrid, moveInGrid } from './icon-grid';
import {
  getIcon,
  iconLabel,
  iconNames,
  type IconModule,
  type IconStyle,
  type IconValue,
} from './icons';
import classes from './IconPicker.module.css';

const RECENT_KEY = 'project-icon-picker:recent';
const ROW_HEIGHT = 44;
const CELL_HEIGHT = 40;
const GRID_PADDING = 4;
const GRID_MAX_HEIGHT = ROW_HEIGHT * 7;
const DROPDOWN_WIDTH = 376;
const MAX_RECENT = 8;

function isIconValue(value: unknown): value is IconValue {
  return (
    !!value &&
    typeof value === 'object' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'style' in value &&
    (value.style === 'outline' || value.style === 'filled')
  );
}

export function ProjectIconSettings() {
  const [icons, setIcons] = useState<IconModule | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [value, setValue] = useState<IconValue | null>(null);
  const [recent, setRecent] = useState<IconValue[]>([]);
  const [style, setStyle] = useState<IconStyle>('outline');
  const [search, setSearch] = useState('');
  const [highlighted, setHighlighted] = useState(-1);
  const [hovered, setHovered] = useState(-1);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [columns, setColumns] = useState(8);
  const openingRef = useRef(false);
  const scrollingToRef = useRef<number | null>(null);
  const pointerStyleRef = useRef(false);
  const highlightedRef = useRef(highlighted);
  const columnsRef = useRef(columns);
  highlightedRef.current = highlighted;
  columnsRef.current = columns;

  useEffect(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      if (Array.isArray(parsed)) {
        setRecent(parsed.filter(isIconValue).slice(0, MAX_RECENT));
      }
    } catch {
      setRecent([]);
    }
  }, []);

  useEffect(() => {
    if (!viewport) {
      return;
    }
    const update = () => {
      if (viewport.clientWidth > 0) {
        const nextColumns = Math.max(3, Math.floor((viewport.clientWidth - 4) / 44));
        if (highlightedRef.current >= 0 && nextColumns !== columnsRef.current) {
          scrollingToRef.current = null;
        }
        setColumns(nextColumns);
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    update();
    return () => observer.disconnect();
  }, [viewport]);

  const names = useMemo(
    () => (icons ? iconNames(icons, style, search) : []),
    [icons, style, search]
  );
  const grid = useMemo(
    () =>
      createGrid(
        names.map((name) => ({ name, style })),
        search.trim() ? [] : recent,
        columns
      ),
    [names, style, search, recent, columns]
  );
  const valueIndex = value?.style === style ? names.indexOf(value.name) : -1;
  const activeIndex = valueIndex < 0 ? -1 : grid.resultsStart + valueIndex;
  const estimateSize = useCallback(
    (index: number) => (grid.rows[index].kind === 'header' ? 28 : ROW_HEIGHT),
    [grid]
  );
  const getItemKey = useCallback((index: number) => `${grid.rows[index].kind}-${index}`, [grid]);
  const virtualizer = useVirtualizer({
    count: grid.rows.length,
    getScrollElement: () => viewport,
    estimateSize,
    getItemKey,
    overscan: 4,
  });

  function scrollToIndex(index: number) {
    const row = grid.iconRows[index];
    if (row === undefined) {
      return;
    }
    scrollingToRef.current = row;
    requestAnimationFrame(() => {
      if (viewport) {
        const top = grid.rowOffsets[row] + GRID_PADDING;
        const bottom = top + CELL_HEIGHT;
        const visibleTop = viewport.scrollTop;
        const visibleBottom = viewport.scrollTop + viewport.clientHeight;

        if (top < visibleTop) {
          viewport.scrollTop = grid.rowOffsets[row];
        } else if (bottom > visibleBottom) {
          viewport.scrollTop = bottom - viewport.clientHeight;
        }
      }
      requestAnimationFrame(() => {
        if (scrollingToRef.current === row) {
          scrollingToRef.current = null;
        }
      });
    });
  }

  function loadIcons() {
    setLoadError(false);
    import('@tabler/icons-react').then(setIcons).catch(() => setLoadError(true));
  }

  function pick(item: IconValue) {
    setValue(item);
    const next = [
      item,
      ...recent.filter((entry) => entry.name !== item.name || entry.style !== item.style),
    ].slice(0, MAX_RECENT);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}
    combobox.closeDropdown();
  }

  const combobox = useVirtualizedCombobox({
    totalOptionsCount: grid.icons.length,
    getOptionId: (index) =>
      grid.icons[index]
        ? index < grid.resultsStart
          ? `project-icon-recent-${index}`
          : `project-icon-${style}-${grid.icons[index].name}`
        : null,
    selectedOptionIndex: highlighted,
    activeOptionIndex: activeIndex,
    setSelectedOptionIndex: (index) => {
      setHighlighted(index);
      if (index >= 0) {
        scrollToIndex(index);
      }
    },
    onSelectedOptionSubmit: (index) => {
      if (grid.icons[index]) {
        pick(grid.icons[index]);
      }
    },
    onDropdownOpen: () => {
      openingRef.current = true;
      scrollingToRef.current = null;
      if (!icons) {
        loadIcons();
      }
      setSearch('');
      setStyle(value?.style || 'outline');
      setHighlighted(-1);
      setHovered(-1);
      if (viewport) {
        viewport.scrollTop = 0;
      }
      requestAnimationFrame(() => combobox.focusSearchInput());
    },
    onDropdownClose: () => {
      openingRef.current = false;
      scrollingToRef.current = null;
      setHighlighted(-1);
      setHovered(-1);
      combobox.focusTarget();
    },
  });

  useEffect(() => {
    if (!combobox.dropdownOpened || !icons || !viewport || !openingRef.current) {
      return;
    }
    const measuredColumns = Math.max(3, Math.floor((viewport.clientWidth - 4) / 44));
    if (viewport.clientWidth === 0 || measuredColumns !== columns) {
      setColumns(measuredColumns);
      return;
    }
    openingRef.current = false;
    const index = activeIndex >= 0 ? activeIndex : grid.icons.length ? 0 : -1;
    setHighlighted(index);
    if (index >= 0) {
      scrollToIndex(index);
    }
  }, [combobox.dropdownOpened, icons, viewport, grid, activeIndex, columns]);

  useEffect(() => {
    if (combobox.dropdownOpened && highlighted >= 0 && !openingRef.current) {
      scrollToIndex(highlighted);
    }
  }, [columns]);

  function changeSearch(next: string) {
    setSearch(next);
    setHighlighted(0);
    setHovered(-1);
    if (viewport) {
      viewport.scrollTop = 0;
    }
  }

  function changeStyle(next: string) {
    setStyle(next as IconStyle);
    setHighlighted(0);
    setHovered(-1);
    if (viewport) {
      viewport.scrollTop = 0;
    }
    if (pointerStyleRef.current) {
      combobox.focusSearchInput();
    }
    pointerStyleRef.current = false;
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (
      [
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Home',
        'End',
        'PageUp',
        'PageDown',
      ].includes(event.key)
    ) {
      event.preventDefault();
      event.stopPropagation();
      const firstVisible = grid.icons.findIndex(
        (_, index) => grid.rowOffsets[grid.iconRows[index]] >= (viewport?.scrollTop || 0)
      );
      const base = highlighted < 0 ? firstVisible : highlighted;
      const page = Math.max(
        1,
        Math.floor((viewport?.clientHeight || GRID_MAX_HEIGHT) / ROW_HEIGHT)
      );
      selectIndex(moveInGrid(grid, base, event.key, page));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      if (highlighted >= 0 && grid.icons[highlighted]) {
        pick(grid.icons[highlighted]);
      }
    }
  }

  function onGridScroll(event: React.UIEvent<HTMLDivElement>) {
    setHovered(-1);
    const element = event.currentTarget;
    if (
      scrollingToRef.current !== null ||
      Math.max(3, Math.floor((element.clientWidth - 4) / 44)) !== columns
    ) {
      return;
    }
    if (highlighted < 0) {
      return;
    }
    const row = grid.iconRows[highlighted];
    if (
      grid.rowOffsets[row] + ROW_HEIGHT <= element.scrollTop ||
      grid.rowOffsets[row] >= element.scrollTop + element.clientHeight
    ) {
      setHighlighted(-1);
    }
  }

  function selectIndex(index: number) {
    setHighlighted(index);
    if (index >= 0) {
      scrollToIndex(index);
    }
  }

  const SelectedIcon = value ? getIcon(icons, value) : null;

  function onTargetKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!combobox.dropdownOpened && ['Enter', ' ', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      combobox.openDropdown();
    } else if (value && (event.key === 'Backspace' || event.key === 'Delete')) {
      event.preventDefault();
      setValue(null);
    }
  }

  return (
    <div className={classes.page}>
      <Stack gap="xl">
        <div>
          <Title order={2}>Project settings</Title>
          <Text size="sm">Choose an icon that makes this project easy to spot.</Text>
        </div>
        <Combobox
          store={combobox}
          resetSelectionOnOptionHover={false}
          width={DROPDOWN_WIDTH}
          position="bottom-start"
        >
          <Combobox.Target
            targetType="button"
            toggleOnPress
            withAriaAttributes={false}
            withKeyboardNavigation={false}
          >
            <InputBase
              readOnly
              label="Project icon"
              pointer
              value={value ? iconLabel(value.name) : ''}
              placeholder="Pick an icon"
              leftSection={SelectedIcon ? <SelectedIcon size={16} aria-hidden /> : null}
              rightSection={
                value ? (
                  <Input.ClearButton
                    aria-label="Clear icon"
                    onClick={(event) => {
                      event.stopPropagation();
                      setValue(null);
                    }}
                  />
                ) : (
                  <Combobox.Chevron />
                )
              }
              rightSectionPointerEvents={value ? 'all' : 'none'}
              aria-haspopup="listbox"
              aria-expanded={combobox.dropdownOpened}
              onKeyDown={onTargetKeyDown}
              className={classes.trigger}
            />
          </Combobox.Target>
          <Combobox.Dropdown
            style={{ maxWidth: 'calc(100vw - 32px)' }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                combobox.closeDropdown();
              }
            }}
          >
            <FocusTrap active={combobox.dropdownOpened}>
              <div className={classes.dropdown}>
                <div className={classes.controls}>
                  <Combobox.Search
                    className={classes.search}
                    placeholder="Search icons"
                    aria-label="Search icons"
                    leftSection={
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden
                      >
                        <circle cx="10" cy="10" r="7" />
                        <path d="m15 15 6 6" />
                      </svg>
                    }
                    value={search}
                    onChange={(event) => changeSearch(event.currentTarget.value)}
                    onKeyDown={onSearchKeyDown}
                    withKeyboardNavigation={false}
                    data-autofocus
                  />
                  <SegmentedControl
                    fullWidth
                    aria-label="Icon style"
                    data={[
                      { label: 'Outline', value: 'outline' },
                      { label: 'Filled', value: 'filled' },
                    ]}
                    value={style}
                    onChange={changeStyle}
                    onPointerDownCapture={() => {
                      pointerStyleRef.current = true;
                    }}
                    onKeyDownCapture={() => {
                      pointerStyleRef.current = false;
                    }}
                  />
                </div>
                {loadError ? (
                  <div className={classes.loading}>
                    <Text size="sm">Could not load icons.</Text>
                    <Button
                      variant="default"
                      size="xs"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={loadIcons}
                    >
                      Retry
                    </Button>
                  </div>
                ) : !icons ? (
                  <div className={classes.loading}>
                    <Loader size="sm" />
                    <Text size="sm">Loading icons…</Text>
                  </div>
                ) : (
                  <Combobox.ScrollArea
                    mah={GRID_MAX_HEIGHT}
                    classNames={{ viewport: classes.viewport }}
                    viewportRef={setViewport}
                    viewportProps={{ tabIndex: -1, onScroll: onGridScroll }}
                  >
                    {grid.icons.length === 0 && (
                      <Text size="sm" className={classes.empty}>
                        Nothing found for “{search}”
                      </Text>
                    )}
                    <Combobox.Options>
                      <div
                        className={classes.virtual}
                        style={
                          {
                            height: virtualizer.getTotalSize() + GRID_PADDING * 2,
                            '--icon-columns': columns,
                          } as React.CSSProperties
                        }
                      >
                        {virtualizer.getVirtualItems().map((item) => {
                          const row = grid.rows[item.index];
                          return (
                            <div
                              key={item.key}
                              className={row.kind === 'header' ? classes.sectionLabel : classes.row}
                              style={{ transform: `translateY(${item.start}px)` }}
                            >
                              {row.kind === 'header'
                                ? row.label
                                : grid.icons
                                    .slice(row.start, row.start + row.count)
                                    .map((entry, offset) => {
                                      const index = row.start + offset;
                                      const Icon = getIcon(icons, entry);
                                      return (
                                        <Combobox.Option
                                          key={`${entry.style}-${entry.name}`}
                                          value={`${entry.style}-${entry.name}`}
                                          id={
                                            index < grid.resultsStart
                                              ? `project-icon-recent-${index}`
                                              : `project-icon-${style}-${entry.name}`
                                          }
                                          className={classes.option}
                                          aria-label={
                                            index < grid.resultsStart
                                              ? `${iconLabel(entry.name)} (${entry.style})`
                                              : iconLabel(entry.name)
                                          }
                                          title={iconLabel(entry.name)}
                                          selected={index === highlighted}
                                          active={index === activeIndex}
                                          onMouseEnter={() => setHovered(index)}
                                          onClick={() => pick(entry)}
                                        >
                                          {Icon && <Icon size={20} stroke={1.5} aria-hidden />}
                                        </Combobox.Option>
                                      );
                                    })}
                            </div>
                          );
                        })}
                      </div>
                    </Combobox.Options>
                  </Combobox.ScrollArea>
                )}
                {icons && grid.icons.length > 0 && (
                  <Text size="xs" className={classes.iconName} aria-live="polite">
                    {hovered >= 0 || highlighted >= 0
                      ? iconLabel(grid.icons[hovered >= 0 ? hovered : highlighted].name)
                      : 'Hover or use arrow keys to preview a name'}
                  </Text>
                )}
              </div>
            </FocusTrap>
          </Combobox.Dropdown>
        </Combobox>
        <div>
          <Text size="sm" fw={600}>
            Selected value
          </Text>
          <pre className={classes.json}>{JSON.stringify(value, null, 2)}</pre>
        </div>
      </Stack>
    </div>
  );
}
