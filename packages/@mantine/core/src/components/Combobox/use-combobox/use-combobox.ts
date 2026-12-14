import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useCallbackRef, useLatestRef, useUncontrolled } from '@mantine/hooks';
import { findElementBySelector, findElementsBySelector, getRootElement } from '../../../core/utils';
import { getFirstIndex, getLastIndex, getNextIndex, getPreviousIndex } from './get-index/get-index';
import { getNavigationItems, virtualOptions } from './virtual-options';

export type ComboboxDropdownEventSource = 'keyboard' | 'mouse' | 'unknown';

export interface ComboboxStore {
  /** Current dropdown opened state */
  dropdownOpened: boolean;

  /** Returns current dropdown opened state */
  isDropdownOpened: () => boolean;

  /** Opens dropdown */
  openDropdown: (eventSource?: ComboboxDropdownEventSource) => void;

  /** Closes dropdown */
  closeDropdown: (eventSource?: ComboboxDropdownEventSource) => void;

  /** Toggles dropdown opened state */
  toggleDropdown: (eventSource?: ComboboxDropdownEventSource) => void;

  /** Returns currently selected option index or `-1` if none of the options is selected */
  getSelectedOptionIndex: () => number;

  /** Selects `Combobox.Option` by index */
  selectOption: (index: number) => void;

  /** Selects first `Combobox.Option` with `active` prop.
   *  If there are no such options, the function does nothing.
   */
  selectActiveOption: () => string | null;

  /** Selects first `Combobox.Option` that is not disabled.
   *  If there are no such options, the function does nothing.
   * */
  selectFirstOption: () => string | null;

  /** Selects last `Combobox.Option` that is not disabled.
   *  If there are no such options, the function does nothing.
   * */
  selectLastOption: () => string | null;

  /** Selects next `Combobox.Option` that is not disabled.
   *  If the current option is the last one, the function selects first option, if `loop` is true.
   */
  selectNextOption: () => string | null;

  /** Selects previous `Combobox.Option` that is not disabled.
   *  If the current option is the first one, the function selects last option, if `loop` is true.
   * */
  selectPreviousOption: () => string | null;

  /** Resets selected option index to -1, removes `data-combobox-selected` from selected option */
  resetSelectedOption: () => void;

  /** Triggers `onClick` event of selected option.
   *  If there is no selected option, the function does nothing.
   */
  clickSelectedOption: () => void;

  /** Updates selected option index to currently selected or active option.
   *  The function is required to be used with searchable components to update selected option index
   *  when options list changes based on search query.
   */
  updateSelectedOptionIndex: (
    target?: 'active' | 'selected' | number,
    options?: { scrollIntoView?: boolean; skipIfPending?: boolean }
  ) => void;

  /** Returns id of the currently selected (highlighted) option element or `null`, used for `aria-activedescendant` */
  getSelectedOptionId: () => string | null;

  /** Subscribes to selected option id changes, returns unsubscribe function */
  subscribeToSelectedOptionId: (listener: () => void) => () => void;

  /** Returns list id, used for `aria-*` attributes */
  getListId: () => string | null;

  /** Sets list id */
  setListId: (id: string) => void;

  /** Ref of `Combobox.Search` input */
  searchRef: React.RefObject<HTMLInputElement | null>;

  /** Moves focus to `Combobox.Search` input */
  focusSearchInput: () => void;

  /** Ref of the target element */
  targetRef: React.RefObject<HTMLElement | null>;

  /** Moves focus to the target element */
  focusTarget: () => void;
}

export interface UseComboboxOptions {
  /** Default value for `dropdownOpened`, `false` by default. Used when the component is uncontrolled */
  defaultOpened?: boolean;

  /** Controlled `dropdownOpened` state. When set, the dropdown opened state is controlled by the parent component */
  opened?: boolean;

  /** Called when `dropdownOpened` state changes. Required for controlled mode */
  onOpenedChange?: (opened: boolean) => void;

  /** Called when dropdown closes with event source: keyboard, mouse or unknown. Useful for analytics or side effects on dropdown closure */
  onDropdownClose?: (eventSource: ComboboxDropdownEventSource) => void;

  /** Called when dropdown opens with event source: keyboard, mouse or unknown. Useful for analytics or side effects on dropdown opening */
  onDropdownOpen?: (eventSource: ComboboxDropdownEventSource) => void;

  /** Determines whether arrow key presses should loop through items (first to last and last to first) @default true */
  loop?: boolean;

  /** `behavior` passed down to `element.scrollIntoView`. Controls the scrolling animation when options are scrolled into view @default 'instant' */
  scrollBehavior?: ScrollBehavior;
}

export function useCombobox({
  defaultOpened,
  opened,
  onOpenedChange,
  onDropdownClose,
  onDropdownOpen,
  loop = true,
  scrollBehavior = 'instant',
}: UseComboboxOptions = {}): ComboboxStore {
  const [dropdownOpened, setDropdownOpened] = useUncontrolled({
    value: opened,
    defaultValue: defaultOpened,
    finalValue: false,
    onChange: onOpenedChange,
  });

  const listId = useRef<string | null>(null);
  const selectedOptionIndex = useRef<number>(-1);
  const selectionVersion = useRef(0);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const targetRef = useRef<HTMLElement | null>(null);
  const dropdownOpenedRef = useLatestRef(dropdownOpened);
  const settings = useLatestRef({ loop, scrollBehavior });
  const handleDropdownOpen = useCallbackRef(onDropdownOpen);
  const handleDropdownClose = useCallbackRef(onDropdownClose);

  const isDropdownOpened = useCallback(() => dropdownOpenedRef.current, []);
  const getListId = useCallback(() => listId.current, []);
  const focusSearchTimeout = useRef<number>(-1);
  const focusTargetTimeout = useRef<number>(-1);
  const selectedIndexUpdateTimeout = useRef<number>(-1);
  const selectedOptionId = useRef<string | null>(null);
  const selectedOptionIdListeners = useRef(new Set<() => void>());

  const setSelectedOptionId = useCallback((id: string | null) => {
    if (selectedOptionId.current !== id) {
      selectedOptionId.current = id;
      selectedOptionIdListeners.current.forEach((listener) => listener());
    }
  }, []);

  const getSelectedOptionId = useCallback(() => selectedOptionId.current, []);

  const subscribeToSelectedOptionId = useCallback((listener: () => void) => {
    selectedOptionIdListeners.current.add(listener);
    return () => {
      selectedOptionIdListeners.current.delete(listener);
    };
  }, []);

  const writeDropdownOpened = useCallbackRef((next: boolean) => {
    if (opened === undefined) {
      dropdownOpenedRef.current = next;
    }

    setDropdownOpened(next);
  });

  const openDropdown: ComboboxStore['openDropdown'] = useCallback((eventSource = 'unknown') => {
    if (!dropdownOpenedRef.current) {
      writeDropdownOpened(true);
      handleDropdownOpen(eventSource);
    }
  }, []);

  const closeDropdown: ComboboxStore['closeDropdown'] = useCallback((eventSource = 'unknown') => {
    if (dropdownOpenedRef.current) {
      writeDropdownOpened(false);
      handleDropdownClose(eventSource);
    }
  }, []);

  const toggleDropdown: ComboboxStore['toggleDropdown'] = useCallback((eventSource = 'unknown') => {
    if (dropdownOpenedRef.current) {
      closeDropdown(eventSource);
    } else {
      openDropdown(eventSource);
    }
  }, []);

  const clearSelectedItem = useCallback(() => {
    if (virtualOptions.has(targetRef)) {
      setSelectedOptionId(null);
      return;
    }
    const root = getRootElement(targetRef.current);
    const selected = findElementBySelector(`#${listId.current} [data-combobox-selected]`, root);
    selected?.removeAttribute('data-combobox-selected');
    setSelectedOptionId(null);
  }, []);

  const selectOption = useCallback(
    (index: number) => {
      const virtual = virtualOptions.get(targetRef);
      if (virtual) {
        const count = virtual.items.length;
        const next = index >= count ? 0 : index < 0 ? count - 1 : index;
        const item = virtual.items[next];
        if (!item || item.disabled) {
          return null;
        }
        selectedOptionIndex.current = next;
        const id = virtual.getId(next);
        setSelectedOptionId(id);
        return id;
      }
      const root = getRootElement(targetRef.current);
      const list = findElementBySelector(`#${listId.current!}`, root);
      const items = list
        ? findElementsBySelector<HTMLDivElement>('[data-combobox-option]', list)
        : null;

      if (!items || items.length === 0) {
        selectedOptionIndex.current = -1;
        clearSelectedItem();
        return null;
      }

      const nextIndex = index >= items.length ? 0 : index < 0 ? items.length - 1 : index;
      selectedOptionIndex.current = nextIndex;

      if (items?.[nextIndex] && !items[nextIndex].hasAttribute('data-combobox-disabled')) {
        clearSelectedItem();
        selectionVersion.current += 1;
        items[nextIndex].setAttribute('data-combobox-selected', 'true');
        items[nextIndex].scrollIntoView({
          block: 'nearest',
          behavior: settings.current.scrollBehavior,
        });
        setSelectedOptionId(items[nextIndex].id || null);
        return items[nextIndex].id;
      }

      return null;
    },
    [clearSelectedItem]
  );

  const selectActiveOption = useCallback(() => {
    const virtual = virtualOptions.get(targetRef);
    if (virtual) {
      const active = virtual.items.findIndex((item) => item.active && !item.disabled);
      return selectOption(active < 0 ? virtual.items.findIndex((item) => !item.disabled) : active);
    }
    const root = getRootElement(targetRef.current);
    const activeOption = findElementBySelector<HTMLDivElement>(
      `#${listId.current} [data-combobox-active]`,
      root
    );

    if (activeOption) {
      const items = findElementsBySelector<HTMLDivElement>(
        `#${listId.current} [data-combobox-option]`,
        root
      );
      const index = items.findIndex((option) => option === activeOption);
      return selectOption(index);
    }

    return selectOption(0);
  }, [selectOption]);

  const getNavigationOptions = () => ({
    ...getNavigationItems(targetRef, listId.current),
    currentIndex: selectedOptionIndex.current,
    loop: settings.current.loop,
  });

  const selectNextOption = useCallback(
    () => selectOption(getNextIndex(getNavigationOptions())),
    []
  );
  const selectPreviousOption = useCallback(
    () => selectOption(getPreviousIndex(getNavigationOptions())),
    []
  );
  const selectFirstOption = useCallback(
    () => selectOption(getFirstIndex(getNavigationOptions())),
    []
  );
  const selectLastOption = useCallback(
    () => selectOption(getLastIndex(getNavigationOptions())),
    []
  );

  const updateSelectedOptionIndex: ComboboxStore['updateSelectedOptionIndex'] = useCallback(
    (target = 'selected', options) => {
      const virtual = virtualOptions.get(targetRef);
      if (virtual) {
        const index =
          typeof target === 'number'
            ? target
            : target === 'active'
              ? virtual.items.findIndex((item) => item.active && !item.disabled)
              : virtual.getIndex(selectedOptionId.current);
        selectedOptionIndex.current = index >= 0 && index < virtual.items.length ? index : -1;
        if (options?.scrollIntoView && selectedOptionIndex.current >= 0) {
          selectOption(selectedOptionIndex.current);
        }
        return;
      }
      if (typeof target === 'number') {
        selectedOptionIndex.current = target;
        const root = getRootElement(targetRef.current);

        const items = findElementsBySelector<HTMLDivElement>(
          `#${listId.current} [data-combobox-option]`,
          root
        );

        if (options?.scrollIntoView) {
          items[target]?.scrollIntoView({
            block: 'nearest',
            behavior: settings.current.scrollBehavior,
          });
        }
        return;
      }

      if (options?.skipIfPending && selectedIndexUpdateTimeout.current !== -1) {
        return;
      }

      window.clearTimeout(selectedIndexUpdateTimeout.current);
      const version = selectionVersion.current;
      selectedIndexUpdateTimeout.current = window.setTimeout(() => {
        selectedIndexUpdateTimeout.current = -1;
        if (virtualOptions.has(targetRef)) {
          return;
        }
        const root = getRootElement(targetRef.current);
        const items = findElementsBySelector<HTMLDivElement>(
          `#${listId.current} [data-combobox-option]`,
          root
        );
        const highlightedIndex =
          target === 'active' && version !== selectionVersion.current
            ? items.findIndex((option) => option.hasAttribute('data-combobox-selected'))
            : -1;
        const index =
          highlightedIndex === -1
            ? items.findIndex((option) => option.hasAttribute(`data-combobox-${target}`))
            : highlightedIndex;

        selectedOptionIndex.current = index;

        if (target === 'selected') {
          setSelectedOptionId(items[index]?.id || null);
        } else if (
          selectedOptionId.current &&
          !items.some((item) => item.id === selectedOptionId.current)
        ) {
          setSelectedOptionId(null);
        }

        if (options?.scrollIntoView) {
          items[index]?.scrollIntoView({
            block: 'nearest',
            behavior: settings.current.scrollBehavior,
          });
        }
      }, 0);
    },
    []
  );

  const resetSelectedOption = useCallback(() => {
    selectedOptionIndex.current = -1;
    clearSelectedItem();
  }, [clearSelectedItem]);

  const clickSelectedOption = useCallback(() => {
    const virtual = virtualOptions.get(targetRef);
    if (virtual) {
      const index = selectedOptionIndex.current;
      if (virtual.items[index] && !virtual.items[index].disabled) {
        virtual.submit(index);
      }
      return;
    }
    const root = getRootElement(targetRef.current);
    const items = findElementsBySelector<HTMLDivElement>(
      `#${listId.current} [data-combobox-option]`,
      root
    );
    const item = items?.[selectedOptionIndex.current];
    item?.click();
  }, []);

  const setListId = useCallback((id: string) => {
    listId.current = id;
  }, []);

  const focusSearchInput = useCallback(() => {
    focusSearchTimeout.current = window.setTimeout(() => searchRef.current?.focus(), 0);
  }, []);

  const focusTarget = useCallback(() => {
    focusTargetTimeout.current = window.setTimeout(() => targetRef.current?.focus(), 0);
  }, []);

  const getSelectedOptionIndex = useCallback(() => selectedOptionIndex.current, []);

  useEffect(
    () => () => {
      window.clearTimeout(focusSearchTimeout.current);
      window.clearTimeout(focusTargetTimeout.current);
      window.clearTimeout(selectedIndexUpdateTimeout.current);
      selectedIndexUpdateTimeout.current = -1;
    },
    []
  );

  return useMemo(
    () => ({
      dropdownOpened,
      isDropdownOpened,
      openDropdown,
      closeDropdown,
      toggleDropdown,

      getSelectedOptionIndex,
      selectOption,
      selectFirstOption,
      selectLastOption,
      selectActiveOption,
      selectNextOption,
      selectPreviousOption,
      resetSelectedOption,
      updateSelectedOptionIndex,

      getSelectedOptionId,
      subscribeToSelectedOptionId,

      getListId,
      setListId,
      clickSelectedOption,

      searchRef,
      focusSearchInput,

      targetRef,
      focusTarget,
    }),
    [dropdownOpened]
  );
}
