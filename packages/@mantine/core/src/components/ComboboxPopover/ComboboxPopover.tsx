import { useMemo, useState } from 'react';
import { useCallbackRef, useId, useIsomorphicEffect, useUncontrolled } from '@mantine/hooks';
import {
  Factory,
  genericFactory,
  Primitive,
  StylesApiProps,
  useProps,
  useResolvedStylesApi,
} from '../../core';
import {
  Combobox,
  ComboboxData,
  ComboboxItem,
  ComboboxLikeRenderOptionInput,
  ComboboxLikeStylesNames,
  ComboboxProps,
  ComboboxVirtualizerProps,
  getOptionsLockup,
  getParsedComboboxData,
  OptionsDropdown,
  OptionsFilter,
  useCombobox,
} from '../Combobox';
import { ScrollAreaProps } from '../ScrollArea';
import { ComboboxPopoverContext, ComboboxPopoverTargetLabel } from './ComboboxPopover.context';
import { ComboboxPopoverValue } from './ComboboxPopover.types';
import { ComboboxPopoverTarget } from './ComboboxPopoverTarget';

export type ComboboxPopoverStylesNames = ComboboxLikeStylesNames | 'search';

export interface ComboboxPopoverProps<
  Multiple extends boolean = false,
  Value extends Primitive = string,
> extends StylesApiProps<ComboboxPopoverFactory> {
  /** If set, multiple items can be selected at the same time @category state */
  multiple?: Multiple;

  /** Accessible name of the options list, also applied to the target element. If not set, the list is labelled by the target element @category accessibility */
  'aria-label'?: string;

  /** Controlled component value @category state */
  value?: ComboboxPopoverValue<Multiple, Value>;

  /** Uncontrolled component default value @category state */
  defaultValue?: ComboboxPopoverValue<Multiple, Value>;

  /** Called when value changes @category state */
  onChange?: (value: ComboboxPopoverValue<Multiple, Value>) => void;

  /** Data used to generate options @category appearance */
  data?: ComboboxData<Value>;

  /** Controlled dropdown opened state @category state */
  dropdownOpened?: boolean;

  /** Uncontrolled dropdown initial opened state @category state */
  defaultDropdownOpened?: boolean;

  /** Called when dropdown opens @category behavior */
  onDropdownOpen?: () => void;

  /** Called when dropdown closes @category behavior */
  onDropdownClose?: () => void;

  /** Called when option is submitted from dropdown with mouse click or Enter key @category behavior */
  onOptionSubmit?: (value: Value) => void;

  /** Props passed down to Combobox component */
  comboboxProps?: ComboboxProps;

  /** Function based on which items are filtered and sorted @category behavior */
  filter?: OptionsFilter<Value>;

  /** Maximum number of options displayed at a time @default Infinity @category appearance */
  limit?: number;

  /** Determines whether the options should be wrapped with ScrollArea.AutoSize @default true */
  withScrollArea?: boolean;

  /** Component that renders visible rows and manages scrolling in place of the dropdown ScrollArea @category behavior */
  virtualizer?: React.ComponentType<ComboboxVirtualizerProps>;

  /** max-height of the dropdown @default 220 @category appearance */
  maxDropdownHeight?: number | string;

  /** If set, the first option is selected when dropdown opens @default false @category behavior */
  selectFirstOptionOnDropdownOpen?: boolean;

  /** Displays check icon near the selected option label @default true @category appearance */
  withCheckIcon?: boolean;

  /** Aligns unchecked labels with the checked one @default false @category appearance */
  withAlignedLabels?: boolean;

  /** Position of the check icon relative to the option label @default 'left' @category appearance */
  checkIconPosition?: 'left' | 'right';

  /** Message displayed when no options match the search query or when there is no data @category appearance */
  nothingFoundMessage?: React.ReactNode;

  /** Allows searching through options @default false @category behavior */
  searchable?: boolean;

  /** Controlled search value @category state */
  searchValue?: string;

  /** Default search value @category state */
  defaultSearchValue?: string;

  /** Called when search changes @category state */
  onSearchChange?: (value: string) => void;

  /** Allows deselecting the selected option by clicking it (only for single mode) @default true @category behavior */
  allowDeselect?: boolean;

  /** A function to render content of the option, replaces the default content of the option @category appearance */
  renderOption?: (item: ComboboxLikeRenderOptionInput<ComboboxItem>) => React.ReactNode;

  /** Props passed down to the underlying ScrollArea component in the dropdown */
  scrollAreaProps?: ScrollAreaProps;

  /** `behavior` passed down to `element.scrollIntoView` when options are scrolled into view with keyboard navigation @default 'instant' @category behavior */
  scrollBehavior?: ScrollBehavior;

  /** Props passed down to the hidden input */
  hiddenInputProps?: Omit<React.ComponentProps<'input'>, 'value'>;

  /** Hidden input name for form submission */
  name?: string;

  /** Hidden input form for form submission */
  form?: string;

  /** Content of the component @category appearance */
  children?: React.ReactNode;

  /** Divider used to separate values in the hidden input value attribute @default ',' */
  hiddenInputValuesDivider?: string;
}

export type ComboboxPopoverFactory = Factory<{
  props: ComboboxPopoverProps;
  ref: HTMLDivElement;
  stylesNames: ComboboxPopoverStylesNames;
  signature: <Multiple extends boolean = false, Value extends Primitive = string>(
    props: ComboboxPopoverProps<Multiple, Value>
  ) => React.JSX.Element;
  staticComponents: {
    Target: typeof ComboboxPopoverTarget;
  };
}>;

const defaultProps = {
  withCheckIcon: true,
  allowDeselect: true,
  checkIconPosition: 'left',
  hiddenInputValuesDivider: ',',
} satisfies Partial<ComboboxPopoverProps>;

export const ComboboxPopover = genericFactory<ComboboxPopoverFactory>((_props) => {
  const props = useProps('ComboboxPopover', defaultProps as any, _props);
  const {
    classNames,
    styles,
    unstyled,
    vars,
    children,
    multiple,
    value,
    defaultValue,
    onChange,
    data,
    dropdownOpened,
    defaultDropdownOpened,
    onDropdownOpen,
    onDropdownClose,
    onOptionSubmit,
    comboboxProps,
    filter,
    limit,
    withScrollArea,
    virtualizer,
    maxDropdownHeight,
    selectFirstOptionOnDropdownOpen,
    withCheckIcon,
    withAlignedLabels,
    checkIconPosition,
    nothingFoundMessage,
    searchable,
    searchValue,
    defaultSearchValue,
    onSearchChange,
    allowDeselect,
    renderOption,
    scrollAreaProps,
    scrollBehavior,
    hiddenInputProps,
    name,
    form,
    hiddenInputValuesDivider,
    attributes,
    ...others
  } = props;

  const generatedTargetId = useId();
  const [targetLabel, setTargetLabel] = useState<ComboboxPopoverTargetLabel>({});
  const [closedByTab, setClosedByTab] = useState(false);
  const ariaLabel = others['aria-label'] || targetLabel.label;
  const searchAttributes = comboboxProps?.attributes?.search ?? attributes?.search;

  const parsedData = useMemo(() => getParsedComboboxData(data), [data]);
  const optionsLockup = useMemo(() => getOptionsLockup(parsedData), [parsedData]);

  const [_value, setValue] = useUncontrolled({
    value,
    defaultValue,
    finalValue: multiple ? ([] as any) : null,
    onChange,
  });

  const [_searchValue, setSearchValue] = useUncontrolled({
    value: searchValue,
    defaultValue: defaultSearchValue,
    finalValue: '',
    onChange: onSearchChange,
  });

  const store = useCombobox({
    opened: dropdownOpened,
    defaultOpened: defaultDropdownOpened,
    scrollBehavior,
    onDropdownOpen: () => {
      onDropdownOpen?.();
      if (searchable) {
        store.focusSearchInput();
      }
      if (selectFirstOptionOnDropdownOpen) {
        store.selectFirstOption();
      }
    },
    onDropdownClose: () => {
      onDropdownClose?.();
      store.resetSelectedOption();
    },
  });

  const returnFocus =
    (comboboxProps?.returnFocus ?? true) && (store.dropdownOpened || !closedByTab);

  useIsomorphicEffect(() => {
    if (store.dropdownOpened) {
      setClosedByTab(false);
    }
  }, [store.dropdownOpened]);

  const handleTab = useCallbackRef((event: React.KeyboardEvent<HTMLElement>) => {
    if (closedByTab && event.key !== 'Tab') {
      setClosedByTab(false);
    }

    if (
      event.key !== 'Tab' ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      !store.isDropdownOpened()
    ) {
      return;
    }

    if (
      !event.shiftKey &&
      event.currentTarget === store.targetRef.current &&
      store.searchRef.current &&
      !store.searchRef.current.disabled
    ) {
      event.preventDefault();
      store.searchRef.current.focus();
      return;
    }

    setClosedByTab(true);
    if (event.currentTarget === store.searchRef.current) {
      store.targetRef.current?.focus({ preventScroll: true });
    }
    store.closeDropdown('keyboard');
  });

  const popoverContext = useMemo(
    () => ({ generatedTargetId, setTargetLabel, onTab: handleTab }),
    [generatedTargetId, handleTab]
  );

  const handleSearchChange = (val: string) => {
    setSearchValue(val);
    store.resetSelectedOption();
  };

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<ComboboxPopoverFactory>({
    props,
    styles,
    classNames,
  });

  const handleOptionSubmit = (val: string) => {
    onOptionSubmit?.(val as any);
    const option = optionsLockup[val];

    if (multiple) {
      const currentValue = Array.isArray(_value) ? _value : [];
      if (currentValue.includes(option.value)) {
        setValue(currentValue.filter((v: any) => v !== option.value) as any);
      } else {
        setValue([...currentValue, option.value] as any);
      }
      store.updateSelectedOptionIndex('selected');
    } else {
      const nextValue = allowDeselect && `${option.value}` === `${_value}` ? null : option.value;
      setValue(nextValue as any);
      store.closeDropdown();
    }

    if (searchable) {
      handleSearchChange('');
    }
  };

  return (
    <>
      <ComboboxPopoverContext.Provider value={popoverContext}>
        <Combobox
          store={store}
          __staticSelector="ComboboxPopover"
          classNames={resolvedClassNames}
          styles={resolvedStyles}
          unstyled={unstyled}
          attributes={attributes}
          onOptionSubmit={handleOptionSubmit}
          {...comboboxProps}
          {...others}
          returnFocus={returnFocus}
        >
          {children}
          <OptionsDropdown
            data={parsedData as any}
            filter={filter as OptionsFilter<Primitive> | undefined}
            virtualizer={virtualizer}
            beforeOptions={
              searchable && (
                <Combobox.Search
                  value={_searchValue}
                  onChange={(event) => handleSearchChange(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    searchAttributes?.onKeyDown?.(event);
                    handleTab(event);
                  }}
                  tabIndex={-1}
                  placeholder="Search..."
                  aria-label={searchAttributes?.['aria-label'] ?? 'Search'}
                  aria-labelledby={searchAttributes?.['aria-labelledby']}
                />
              )
            }
            search={searchable ? _searchValue : undefined}
            limit={limit}
            hiddenWhenEmpty={!searchable && !nothingFoundMessage}
            withScrollArea={withScrollArea}
            maxDropdownHeight={maxDropdownHeight}
            filterOptions={searchable}
            value={_value}
            checkIconPosition={checkIconPosition}
            withCheckIcon={withCheckIcon}
            withAlignedLabels={withAlignedLabels}
            nothingFoundMessage={nothingFoundMessage}
            unstyled={unstyled}
            renderOption={renderOption}
            scrollAreaProps={scrollAreaProps}
            labelId={targetLabel.labelledBy || (ariaLabel ? undefined : generatedTargetId)}
            aria-label={ariaLabel}
            multiple={multiple}
          />
        </Combobox>
      </ComboboxPopoverContext.Provider>
      <Combobox.HiddenInput
        name={name}
        value={_value}
        form={form}
        valuesDivider={hiddenInputValuesDivider}
        {...hiddenInputProps}
      />
    </>
  );
});

ComboboxPopover.classes = Combobox.classes;
ComboboxPopover.displayName = '@mantine/core/ComboboxPopover';
ComboboxPopover.Target = ComboboxPopoverTarget;
