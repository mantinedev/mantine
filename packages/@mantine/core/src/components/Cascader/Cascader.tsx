import { Fragment, useEffect, useMemo, useRef } from 'react';
import { SafePolygonOptions } from '@floating-ui/react';
import { useId, useUncontrolled } from '@mantine/hooks';
import {
  BoxProps,
  ElementProps,
  extractStyleProps,
  Factory,
  factory,
  MantineColor,
  StylesApiProps,
  useDirection,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '../../core';
import { CheckIcon } from '../Checkbox/CheckIcon';
import {
  Combobox,
  ComboboxLikeStylesNames,
  ComboboxProps,
  ComboboxVirtualizerProps,
  useCombobox,
} from '../Combobox';
import { getComboboxLabelId } from '../Combobox/get-combobox-label-id/get-combobox-label-id';
import { isExternalInputChange } from '../Combobox/is-external-input-change/is-external-input-change';
import { OptionsStatus } from '../Combobox/OptionsDropdown/OptionsStatus';
import { VirtualDropdown, type VirtualRowProps } from '../Combobox/OptionsDropdown/VirtualDropdown';
import { useComboboxInputTarget } from '../Combobox/use-combobox-target-props/use-combobox-input-target';
import {
  __BaseInputProps,
  __InputStylesNames,
  ClearSectionMode,
  InputClearButtonProps,
  InputVariant,
} from '../Input';
import { InputBase } from '../InputBase';
import { usePopoverContext } from '../Popover/Popover.context';
import { PopoverScrollArea } from '../Popover/PopoverScrollArea/PopoverScrollArea';
import { ScrollAreaProps } from '../ScrollArea';
import { VisuallyHidden } from '../VisuallyHidden';
import { CascaderColumns, getCascaderOptionId } from './CascaderColumns';
import { flattenCascaderPaths } from './flatten-cascader-paths';
import {
  findEnabledCascaderOptionIndex,
  getCascaderIndexPath,
  getCascaderOptionText,
} from './get-cascader-columns';
import { useCascader } from './use-cascader';
import classes from './Cascader.module.css';

export interface CascaderOption {
  /** Option value, must be unique across the whole data tree */
  value: string;

  /** Option label, if not set `value` is used instead */
  label?: React.ReactNode;

  /** Nested options */
  children?: CascaderOption[];

  /** If set, the option cannot be selected or expanded */
  disabled?: boolean;
}

export interface CascaderFormatValueInput {
  /** Selected path from root to node */
  value: string[];

  /** Option chain resolved from the selected path */
  options: CascaderOption[];
}

export type CascaderFormatValue = (input: CascaderFormatValueInput) => React.ReactNode;

export type CascaderSafeAreaPolygonOptions = Omit<SafePolygonOptions, 'blockPointerEvents'>;

export type CascaderStylesNames =
  | __InputStylesNames
  | ComboboxLikeStylesNames
  | 'columnsList'
  | 'columnsOverflow'
  | 'column'
  | 'columnScroll'
  | 'columnOption'
  | 'columnOptionLabel'
  | 'columnOptionIcon'
  | 'columnOptionCheck'
  | 'columnEmpty'
  | 'flatOption';

export interface CascaderProps
  extends
    BoxProps,
    __BaseInputProps,
    StylesApiProps<CascaderFactory>,
    ElementProps<'input', 'size' | 'value' | 'defaultValue' | 'onChange'> {
  /** Hierarchical options data @category appearance */
  data: CascaderOption[];

  /** Controlled selected path from root to node @category state */
  value?: string[] | null;

  /** Uncontrolled selected path from root to node @category state */
  defaultValue?: string[] | null;

  /** Called when the selected path changes with the path and the resolved option chain @category state */
  onChange?: (value: string[] | null, options: CascaderOption[]) => void;

  /** If set, any intermediate option can be selected, not only leaf options @default false @category behavior */
  changeOnSelect?: boolean;

  /** Determines whether the dropdown should be closed when a value is selected, defaults to `!allowDeselect` @category behavior */
  closeOnSelect?: boolean;

  /** If set, the selected value can be deselected by selecting it again @default true @category behavior */
  allowDeselect?: boolean;

  /** If set, the check icon is displayed on the selected option @default true @category appearance */
  withCheckIcon?: boolean;

  /** Position of the check icon relative to the option label @default 'right' @category appearance */
  checkIconPosition?: 'left' | 'right';

  /** Renders the dropdown as cascading columns. When `false`, options are rendered as a flat list of paths, the same way as search results (useful for narrow/mobile layouts) @default true @category appearance */
  withColumns?: boolean;

  /** Determines how the next column is opened @default 'click' @category behavior */
  expandTrigger?: 'click' | 'hover';

  /** Determines whether the next column stays open while the cursor moves toward it, applicable only when `expandTrigger="hover"`. Pass an object to configure safe polygon behavior. @default true @category behavior */
  safeAreaPolygon?: boolean | CascaderSafeAreaPolygonOptions;

  /** If set, options can be searched by their flattened paths @default false @category behavior */
  searchable?: boolean;

  /** Controlled search value @category state */
  searchValue?: string;

  /** Uncontrolled search value @category state */
  defaultSearchValue?: string;

  /** Called when the search value changes @category state */
  onSearchChange?: (value: string) => void;

  /** Custom search filter, matched against the full option path @category behavior */
  filter?: (query: string, options: CascaderOption[]) => boolean;

  /** Custom rendering of a search result row @category appearance */
  renderSearchOption?: (query: string, options: CascaderOption[]) => React.ReactNode;

  /** A function to format the selected path displayed in the input, should return a string @category appearance */
  formatValue?: CascaderFormatValue;

  /** Custom rendering of an option in columns @category appearance */
  renderOption?: (option: CascaderOption, level: number) => React.ReactNode;

  /** Path separator displayed in the input and search results @default '/' @category appearance */
  separator?: React.ReactNode;

  /** Width of each column @category appearance */
  columnWidth?: number | string;

  /** Maximum number of columns (levels) displayed next to each other, deeper levels replace earlier ones @default 3 @category appearance */
  maxDisplayedLevels?: number;

  /** `aria-label` and `title` of the control that reveals levels hidden before the visible ones by `maxDisplayedLevels` @default 'Show previous levels' @category accessibility */
  previousLevelsControlLabel?: string;

  /** `aria-label` and `title` of the control that reveals levels hidden after the visible ones by `maxDisplayedLevels` @default 'Show next levels' @category accessibility */
  nextLevelsControlLabel?: string;

  /** Max height of a column before it becomes scrollable @default 260 @category appearance */
  maxDropdownHeight?: number | string;

  /** Component that virtualizes search results and the flat list shown when `withColumns` is false @category behavior */
  virtualizer?: React.ComponentType<ComboboxVirtualizerProps>;

  /** Message displayed when there are no options or search results @category appearance */
  nothingFoundMessage?: React.ReactNode;

  /** If set, the clear button is displayed when a value is selected @default false @category behavior */
  clearable?: boolean;

  /** Determines how the clear button and `rightSection` are rendered @default 'both' @category appearance */
  clearSectionMode?: ClearSectionMode;

  /** Props passed down to the clear button */
  clearButtonProps?: InputClearButtonProps;

  /** Called when the clear button is clicked @category behavior */
  onClear?: () => void;

  /** Controlled dropdown opened state @category state */
  dropdownOpened?: boolean;

  /** Uncontrolled dropdown opened state @category state */
  defaultDropdownOpened?: boolean;

  /** Called when the dropdown opens @category state */
  onDropdownOpen?: () => void;

  /** Called when the dropdown closes @category state */
  onDropdownClose?: () => void;

  /** Props passed down to the underlying `Combobox` component */
  comboboxProps?: ComboboxProps;

  /** Props passed down to the dropdown `ScrollArea` */
  scrollAreaProps?: ScrollAreaProps;

  /** Controls the default chevron color @category appearance */
  chevronColor?: MantineColor;

  /** Props passed down to the hidden input */
  hiddenInputProps?: Omit<React.ComponentProps<'input'>, 'value'>;

  /** Opens the dropdown when the input is focused in `searchable` mode @default true @category behavior */
  openOnFocus?: boolean;
}

export type CascaderFactory = Factory<{
  props: CascaderProps;
  ref: HTMLInputElement;
  stylesNames: CascaderStylesNames;
  variant: InputVariant;
}>;

const defaultProps = {
  expandTrigger: 'click',
  safeAreaPolygon: true,
  changeOnSelect: false,
  allowDeselect: true,
  withCheckIcon: true,
  checkIconPosition: 'right',
  withColumns: true,
  searchable: false,
  separator: '/',
  maxDisplayedLevels: 3,
  previousLevelsControlLabel: 'Show previous levels',
  nextLevelsControlLabel: 'Show next levels',
  maxDropdownHeight: 260,
  openOnFocus: true,
  size: 'sm',
} satisfies Partial<CascaderProps>;

function joinPathLabels(options: CascaderOption[], separator: string): string {
  return options.map(getCascaderOptionText).join(` ${separator} `);
}

function defaultCascaderFilter(
  query: string,
  options: CascaderOption[],
  separator: string
): boolean {
  const trimmed = query.trim().toLowerCase();
  if (trimmed.length === 0) {
    return true;
  }
  return joinPathLabels(options, separator).toLowerCase().includes(trimmed);
}

function defaultRenderSearchOption(
  options: CascaderOption[],
  separator: React.ReactNode
): React.ReactNode {
  return options.map((option, index) => (
    <Fragment key={option.value}>
      {index > 0 && <span data-cascader-separator> {separator} </span>}
      {option.label ?? option.value}
    </Fragment>
  ));
}

function CascaderStatus({ children }: { children: React.ReactNode }) {
  const ctx = usePopoverContext();

  return (
    <VisuallyHidden role="status" aria-live="polite">
      {ctx.opened && !ctx.disabled && !ctx.referenceHidden ? children : null}
    </VisuallyHidden>
  );
}

export const Cascader = factory<CascaderFactory>((_props) => {
  const props = useProps(['Input', 'InputWrapper', 'Cascader'], defaultProps as any, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    size,
    data,
    value,
    defaultValue,
    onChange,
    changeOnSelect,
    closeOnSelect,
    allowDeselect,
    withCheckIcon,
    checkIconPosition,
    withColumns,
    expandTrigger,
    safeAreaPolygon,
    searchable,
    searchValue,
    defaultSearchValue,
    onSearchChange,
    filter,
    renderSearchOption,
    formatValue,
    renderOption,
    separator,
    columnWidth,
    maxDisplayedLevels,
    previousLevelsControlLabel,
    nextLevelsControlLabel,
    maxDropdownHeight,
    virtualizer,
    nothingFoundMessage,
    clearable,
    clearSectionMode,
    clearButtonProps,
    onClear,
    dropdownOpened,
    defaultDropdownOpened,
    onDropdownOpen,
    onDropdownClose,
    comboboxProps,
    scrollAreaProps,
    chevronColor,
    hiddenInputProps,
    openOnFocus,
    variant,
    onKeyDown,
    onFocus,
    onBlur,
    onClick,
    readOnly,
    disabled,
    radius,
    rightSection,
    rightSectionWidth,
    rightSectionPointerEvents,
    rightSectionProps,
    leftSection,
    leftSectionWidth,
    leftSectionPointerEvents,
    leftSectionProps,
    inputContainer,
    inputWrapperOrder,
    withAsterisk,
    labelProps,
    descriptionProps,
    errorProps,
    successProps,
    wrapperProps,
    description,
    label,
    error,
    success,
    withErrorStyles,
    withSuccessStyles,
    name,
    form,
    id,
    placeholder,
    required,
    mod,
    attributes,
    ...others
  } = props;

  const _id = useId(id);
  const { dir } = useDirection();
  const separatorString =
    typeof separator === 'string' || typeof separator === 'number' ? String(separator) : '/';

  const store = useCombobox({
    opened: dropdownOpened,
    defaultOpened: defaultDropdownOpened,
    onDropdownOpen: () => {
      onDropdownOpen?.();
      cascader.resetActivePath();
    },
    onDropdownClose: () => {
      onDropdownClose?.();
      syncSearchToValue();
    },
  });

  const shouldCloseOnSelect = closeOnSelect ?? !allowDeselect;

  const cascader = useCascader({
    data,
    value,
    defaultValue,
    onChange,
    changeOnSelect,
    allowDeselect,
    expandTrigger,
    searchable,
    dir,
    onSelect: () => {
      if (shouldCloseOnSelect) {
        store.closeDropdown();
      }
    },
  });

  const getStyles = useStyles<CascaderFactory>({
    name: 'Cascader',
    classes,
    props: props as any,
    classNames,
    styles,
    unstyled,
    attributes,
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<CascaderFactory>({
    props,
    styles,
    classNames,
  });

  const {
    styleProps,
    rest: { type, autoComplete, ...rest },
  } = extractStyleProps(others);

  const { targetProps, fieldProps } = useComboboxInputTarget({
    target: 'ComboboxTarget',
    store: comboboxProps?.store ?? store,
    readOnly,
    autoComplete,
  });

  const displayString = useMemo(() => {
    if (cascader.pathOptions.length === 0 || !cascader.value) {
      return '';
    }
    if (formatValue) {
      const rendered = formatValue({ value: cascader.value, options: cascader.pathOptions });
      if (typeof rendered === 'string' || typeof rendered === 'number') {
        return String(rendered);
      }
    }
    return joinPathLabels(cascader.pathOptions, separatorString);
  }, [cascader.pathOptions, cascader.value, formatValue, separatorString]);

  const initialSearchValue = useMemo(() => (searchable ? displayString : ''), []);

  const [_searchValue, setSearchValue] = useUncontrolled({
    value: searchValue,
    defaultValue: defaultSearchValue,
    finalValue: initialSearchValue,
    onChange: onSearchChange,
  });

  const syncSearchToValue = () => {
    if (searchable) {
      setSearchValue(displayString);
    }
  };

  const isSearching =
    !!searchable && _searchValue.trim().length > 0 && _searchValue !== displayString;

  const valueKey = cascader.value ? JSON.stringify(cascader.value) : null;
  const synced = useRef({ valueKey, displayString });

  useEffect(() => {
    const previous = synced.current;
    if (previous.valueKey === valueKey && previous.displayString === displayString) {
      return;
    }
    synced.current = { valueKey, displayString };

    if (previous.valueKey !== valueKey || !store.dropdownOpened) {
      syncSearchToValue();
    }
  }, [valueKey, displayString]);

  const showFlatList = isSearching || !withColumns;

  const flatPaths = useMemo(() => flattenCascaderPaths(data), [data]);

  const flatListItems = useMemo(() => {
    if (!showFlatList) {
      return [];
    }
    const base = flatPaths.filter((flatPath) => (changeOnSelect ? true : flatPath.leaf));
    if (!isSearching) {
      return base;
    }
    return base.filter((flatPath) =>
      filter
        ? filter(_searchValue, flatPath.options)
        : defaultCascaderFilter(_searchValue, flatPath.options, separatorString)
    );
  }, [flatPaths, showFlatList, isSearching, _searchValue, changeOnSelect, filter, separatorString]);

  const canInteract = !readOnly && !disabled;

  const previousLevelsControlRef = useRef<HTMLButtonElement>(null);
  const nextLevelsControlRef = useRef<HTMLButtonElement>(null);
  const isLevelsControl = (target: EventTarget | null) =>
    !!target &&
    (target === previousLevelsControlRef.current || target === nextLevelsControlRef.current);

  const handleBlur = ({ relatedTarget }: React.FocusEvent<HTMLElement>) => {
    const target = (comboboxProps?.store ?? store).targetRef.current;
    if (!relatedTarget || (relatedTarget !== target && !isLevelsControl(relatedTarget))) {
      store.closeDropdown();
    }
  };

  const handleSearchChange = (nextValue: string) => {
    setSearchValue(nextValue);
    store.resetSelectedOption();
    if (canInteract) {
      store.openDropdown();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);

    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
      return;
    }

    if (event.key === 'Escape') {
      store.closeDropdown();
      return;
    }

    if (showFlatList || !canInteract) {
      return;
    }

    if (!store.dropdownOpened) {
      const opensDropdown =
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === (dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight') ||
        event.key === 'Enter' ||
        (!searchable && event.key === ' ');

      if (opensDropdown) {
        event.preventDefault();
        cascader.setKeyboardNav(true);
        store.openDropdown();

        if (!cascader.value && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
          const rootIndex =
            event.key === 'ArrowDown'
              ? findEnabledCascaderOptionIndex(data, -1, 1)
              : findEnabledCascaderOptionIndex(data, data.length, -1);
          if (rootIndex >= 0) {
            cascader.setActivePath([data[rootIndex].value]);
          }
        }
      }
      return;
    }

    if (cascader.handleColumnsKeyDown(event)) {
      event.preventDefault();
    } else if (!searchable && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
    }
  };

  const clearButton = (
    <Combobox.ClearButton
      {...clearButtonProps}
      onClear={() => {
        onClear?.();
        cascader.setValue(null);
        cascader.setActivePath([]);
        setSearchValue('');
        store.focusTarget();
      }}
    />
  );

  const hasValue = Array.isArray(cascader.value) && cascader.value.length > 0;
  const _clearable = clearable && hasValue && !disabled && !readOnly;

  const labelId =
    rest['aria-labelledby'] ||
    (rest['aria-label']
      ? undefined
      : getComboboxLabelId({ id: _id, label, labelProps, inputWrapperOrder }));
  const listId = _id && canInteract && data.length > 0 ? `${_id}-cascader-list` : undefined;
  const currentOptionId =
    !showFlatList &&
    !cascader.currentOptionHidden &&
    store.dropdownOpened &&
    cascader.keyboardNav &&
    cascader.activePath.length > 0
      ? getCascaderOptionId(listId, getCascaderIndexPath(data, cascader.activePath))
      : undefined;

  const hasOptions = showFlatList ? flatListItems.length > 0 : data.length > 0;
  const hasTextMessage =
    !!nothingFoundMessage &&
    (typeof nothingFoundMessage === 'string' ||
      typeof nothingFoundMessage === 'number' ||
      typeof nothingFoundMessage === 'bigint');

  const renderFlatRow = (index: number, virtualProps?: VirtualRowProps) => {
    const flatPath = flatListItems[index];
    const pathKey = JSON.stringify(flatPath.path);
    const active = valueKey !== null && pathKey === valueKey;
    return (
      <Combobox.Option
        {...virtualProps}
        key={pathKey}
        value={`${index}`}
        active={active}
        disabled={flatPath.disabled}
      >
        <span {...getStyles('flatOption')}>
          {active && withCheckIcon && checkIconPosition === 'left' && (
            <CheckIcon {...getStyles('columnOptionCheck')} />
          )}
          <span {...getStyles('columnOptionLabel')}>
            {renderSearchOption
              ? renderSearchOption(_searchValue, flatPath.options)
              : defaultRenderSearchOption(flatPath.options, separator)}
          </span>
          {active && withCheckIcon && checkIconPosition !== 'left' && (
            <CheckIcon {...getStyles('columnOptionCheck')} />
          )}
        </span>
      </Combobox.Option>
    );
  };

  const renderDropdown = (options?: React.ReactNode) => (
    <Combobox.Dropdown
      hidden={readOnly || disabled || (!hasOptions && !nothingFoundMessage)}
      style={showFlatList ? undefined : { padding: 0 }}
    >
      {showFlatList ? (
        hasOptions && (
          <Combobox.Options labelledBy={labelId} aria-label={rest['aria-label']}>
            {options}
          </Combobox.Options>
        )
      ) : (
        <CascaderColumns
          data={data}
          activePath={cascader.activePath}
          value={cascader.value}
          keyboardNav={cascader.keyboardNav}
          currentOptionId={currentOptionId}
          onCurrentOptionHiddenChange={cascader.setCurrentOptionHidden}
          withCheckIcon={withCheckIcon}
          checkIconPosition={checkIconPosition}
          renderOption={renderOption}
          columnWidth={columnWidth}
          maxDisplayedLevels={maxDisplayedLevels}
          previousLevelsControlLabel={previousLevelsControlLabel}
          nextLevelsControlLabel={nextLevelsControlLabel}
          previousLevelsControlRef={previousLevelsControlRef}
          nextLevelsControlRef={nextLevelsControlRef}
          onLevelsControlBlur={handleBlur}
          returnFocusOnEscape={comboboxProps?.returnFocus !== false}
          maxDropdownHeight={maxDropdownHeight}
          nothingFoundMessage={nothingFoundMessage}
          hideEmptyStatus={hasTextMessage}
          getStyles={getStyles}
          unstyled={unstyled}
          scrollAreaProps={scrollAreaProps}
          onOptionClick={cascader.handleOptionClick}
          onOptionMouseEnter={cascader.handleOptionMouseEnter}
          onColumnsMouseLeave={() => {
            if (expandTrigger === 'hover') {
              cascader.resetActivePath();
            }
          }}
          onPointerActivity={() => cascader.setKeyboardNav(false)}
          listId={listId}
          labelId={labelId}
          ariaLabel={rest['aria-label']}
          safeAreaPolygon={expandTrigger === 'hover' ? safeAreaPolygon : false}
        />
      )}
      {!!nothingFoundMessage && (showFlatList || hasOptions) && (
        <OptionsStatus visible={!hasOptions} {...(hasTextMessage && { 'aria-hidden': true })}>
          <Combobox.Empty>{nothingFoundMessage}</Combobox.Empty>
        </OptionsStatus>
      )}
    </Combobox.Dropdown>
  );

  const dropdown =
    showFlatList && virtualizer ? (
      <VirtualDropdown
        virtualizer={virtualizer}
        rows={flatListItems.map((item, index) => ({
          value: `${index}`,
          optionKey: JSON.stringify(item.path),
          label: item.options.map(getCascaderOptionText).join(separatorString),
          disabled: item.disabled,
          active: JSON.stringify(item.path) === valueKey,
        }))}
        renderRow={renderFlatRow}
      >
        {renderDropdown}
      </VirtualDropdown>
    ) : (
      renderDropdown(
        showFlatList && (
          <PopoverScrollArea
            mah={maxDropdownHeight}
            scrollbarSize="var(--combobox-padding)"
            {...scrollAreaProps}
            offsetScrollbars={scrollAreaProps?.offsetScrollbars !== false}
          >
            {flatListItems.map((_, index) => renderFlatRow(index))}
          </PopoverScrollArea>
        )
      )
    );

  return (
    <>
      <Combobox
        store={store}
        __staticSelector="Cascader"
        classNames={resolvedClassNames}
        styles={resolvedStyles}
        unstyled={unstyled}
        readOnly={readOnly}
        size={size}
        attributes={attributes}
        width={showFlatList ? 'target' : 'max-content'}
        position="bottom-start"
        onOptionSubmit={(val) => {
          const index = Number(val);
          const flatPath = flatListItems[index];
          if (!flatPath || flatPath.disabled) {
            return;
          }
          cascader.selectPath(flatPath.path);
          cascader.setActivePath(flatPath.path);
        }}
        {...comboboxProps}
      >
        <Combobox.Target
          targetType={searchable ? 'input' : 'button'}
          withKeyboardNavigation={showFlatList}
          {...targetProps}
          {...(showFlatList || readOnly ? null : { 'aria-activedescendant': currentOptionId })}
        >
          <InputBase
            id={_id}
            form={form}
            __defaultRightSection={
              <Combobox.Chevron
                size={size}
                error={error}
                unstyled={unstyled}
                color={chevronColor}
              />
            }
            __clearSection={clearButton}
            __clearable={_clearable}
            __clearSectionMode={clearSectionMode}
            rightSection={rightSection}
            rightSectionPointerEvents={rightSectionPointerEvents || 'none'}
            {...rest}
            {...styleProps}
            {...fieldProps}
            size={size}
            __staticSelector="Cascader"
            disabled={disabled}
            readOnly={readOnly || !searchable}
            value={searchable ? _searchValue : displayString}
            onChange={(event) => {
              if (isExternalInputChange(event)) {
                return;
              }

              handleSearchChange(event.currentTarget.value);
            }}
            onFocus={(event) => {
              if (
                openOnFocus &&
                searchable &&
                canInteract &&
                !isLevelsControl(event.relatedTarget)
              ) {
                store.openDropdown();
              }
              onFocus?.(event);
            }}
            onBlur={(event) => {
              handleBlur(event);
              onBlur?.(event);
            }}
            onClick={(event) => {
              if (canInteract) {
                cascader.setKeyboardNav(false);
                if (searchable) {
                  store.openDropdown();
                } else {
                  store.toggleDropdown();
                }
              }
              onClick?.(event);
            }}
            onKeyDown={handleKeyDown}
            classNames={resolvedClassNames}
            styles={resolvedStyles}
            unstyled={unstyled}
            pointer={!searchable}
            error={error}
            success={success}
            attributes={attributes}
            className={className}
            style={style}
            variant={variant}
            radius={radius}
            leftSection={leftSection}
            leftSectionWidth={leftSectionWidth}
            leftSectionPointerEvents={leftSectionPointerEvents}
            leftSectionProps={leftSectionProps}
            rightSectionWidth={rightSectionWidth}
            rightSectionProps={rightSectionProps}
            inputContainer={inputContainer}
            inputWrapperOrder={inputWrapperOrder}
            withAsterisk={withAsterisk}
            labelProps={labelProps}
            descriptionProps={descriptionProps}
            errorProps={errorProps}
            successProps={successProps}
            wrapperProps={wrapperProps}
            description={description}
            label={label}
            withErrorStyles={withErrorStyles}
            withSuccessStyles={withSuccessStyles}
            placeholder={placeholder}
            required={required}
            mod={mod}
          />
        </Combobox.Target>
        {hasTextMessage && (
          <CascaderStatus>{canInteract && !hasOptions ? nothingFoundMessage : null}</CascaderStatus>
        )}
        {dropdown}
      </Combobox>
      <Combobox.HiddenInput
        value={cascader.value}
        name={name}
        form={form}
        disabled={disabled}
        {...hiddenInputProps}
      />
    </>
  );
});

Cascader.classes = { ...InputBase.classes, ...Combobox.classes, ...classes };
Cascader.displayName = '@mantine/core/Cascader';
