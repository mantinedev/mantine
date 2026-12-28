import { Fragment, useCallback, useEffect, useMemo, useRef } from 'react';
import { useId, useLatestRef, useUncontrolled } from '@mantine/hooks';
import {
  BoxProps,
  ElementProps,
  extractStyleProps,
  Factory,
  genericFactory,
  MantineColor,
  StylesApiProps,
  useDirection,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '../../core';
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
import { Pill } from '../Pill';
import { PillsInput } from '../PillsInput';
import { useReadOnlyPillDescription } from '../PillsInput/use-read-only-pill-description';
import { ScrollArea, ScrollAreaProps } from '../ScrollArea';
import { TreeNodeData } from '../Tree';
import { isNodeChecked, isNodeIndeterminate } from '../Tree/checked-state/checked-state';
import { filterTreeData } from '../Tree/filter-tree-data/filter-tree-data';
import { findTreeNode, getLeafValues, hasLoadedChildren } from '../Tree/tree-walk/tree-walk';
import { getTreeExpandedState, TreeExpandedState } from '../Tree/use-tree';
import { flattenTreeSelectData } from './flatten-tree-select-data';
import {
  CheckedStrategy,
  checkedToValue,
  expandToLeafChecked,
} from './get-checked-values-by-strategy';
import { getLimitedCheckboxValues } from './get-limited-checkbox-values';
import {
  TreeSelectChevronAriaLabels,
  TreeSelectOption,
  TreeSelectRenderNodePayload,
} from './TreeSelectOption';
import classes from './TreeSelect.module.css';

export type TreeSelectStylesNames =
  | __InputStylesNames
  | ComboboxLikeStylesNames
  | 'pill'
  | 'pillsList'
  | 'inputField';

export type TreeSelectMode = 'single' | 'multiple' | 'checkbox';

export type TreeSelectValue<Mode extends TreeSelectMode> = Mode extends 'single'
  ? string | null
  : string[];

export interface TreeSelectRenderPillPayload {
  /** Node associated with the pill. If the value is not present in `data`, a placeholder node with `label` equal to the value is passed. */
  node: TreeNodeData;

  /** Selected value that the pill represents */
  value: string;

  /** Removes the value from the selection. In `checkbox` mode unchecks the node and, unless `checkStrictly` is set, all its children, same as the default pill remove button. */
  onRemove: () => void;

  /** Value of the `disabled` prop passed to the component */
  disabled?: boolean;

  /** Value of the `readOnly` prop passed to the component */
  readOnly?: boolean;
}

export interface TreeSelectProps<Mode extends TreeSelectMode = 'single'>
  extends
    BoxProps,
    __BaseInputProps,
    StylesApiProps<TreeSelectFactory>,
    ElementProps<'input', 'size' | 'value' | 'defaultValue' | 'onChange'> {
  /** Tree data @category appearance */
  data: TreeNodeData[];

  /** Selection mode: 'single', 'multiple', or 'checkbox' (with cascade) @default 'single' @category state */
  mode?: Mode;

  /** Controlled value @category state */
  value?: TreeSelectValue<Mode>;

  /** Default value @category state */
  defaultValue?: TreeSelectValue<Mode>;

  /** Called when value changes @category state */
  onChange?: (value: TreeSelectValue<Mode>) => void;

  /** Disables parent-child cascade in checkbox mode @default false @category behavior */
  checkStrictly?: boolean;

  /** Controls which checked nodes appear in value/pills in checkbox mode @default 'child' @category state */
  checkedStrategy?: CheckedStrategy;

  /** Default expanded node values @category state */
  defaultExpandedValues?: string[];

  /** Expand all nodes by default @default false @category state */
  defaultExpandAll?: boolean;

  /** Controlled expanded state @category state */
  expandedValues?: string[];

  /** Called when expanded state changes @category state */
  onExpandedChange?: (values: string[]) => void;

  /** Also toggle expand when clicking a parent node (not just the chevron). In `single` and `multiple` modes, parent clicks only expand; only leaves can be selected. In `checkbox` mode, parent clicks both check and expand. @default false @category behavior */
  expandOnClick?: boolean;

  /** Enables search filtering @default false @category behavior */
  searchable?: boolean;

  /** Controlled search value @category state */
  searchValue?: string;

  /** Default search value @category state */
  defaultSearchValue?: string;

  /** Called when search changes @category state */
  onSearchChange?: (value: string) => void;

  /** Custom filter function @category behavior */
  filter?: (query: string, node: TreeNodeData) => boolean;

  /** Message when no nodes match search @category appearance */
  nothingFoundMessage?: React.ReactNode;

  /** Allows deselecting in single mode @default true @category behavior */
  allowDeselect?: boolean;

  /** Shows clear button @default false @category behavior */
  clearable?: boolean;

  /** Determines how the clear button and rightSection are rendered @default 'both' @category appearance */
  clearSectionMode?: ClearSectionMode;

  /** Props for the clear button */
  clearButtonProps?: InputClearButtonProps;

  /** Maximum selectable values (multiple/checkbox mode) @category behavior */
  maxValues?: number;

  /** Maximum displayed pills before "+N more" @category appearance */
  maxDisplayedValues?: number;

  /** Content shown when values overflow maxDisplayedValues @category appearance */
  maxDisplayedValuesContent?: React.ReactNode | ((overflow: number) => React.ReactNode);

  /** Determines whether pills wrap to the next line when they do not fit. When `false`, the input keeps one line: pills shrink with an ellipsis, combine with `maxDisplayedValues` to collapse the rest into the `+N more` pill @default true @category appearance */
  wrapPills?: boolean;

  /** Called with removed value in multiple/checkbox mode @category behavior */
  onRemove?: (value: string) => void;

  /** Called when clear button is clicked @category behavior */
  onClear?: () => void;

  /** Custom node rendering in the dropdown @category appearance */
  renderNode?: (payload: TreeSelectRenderNodePayload) => React.ReactNode;

  /** Custom pill rendering in `multiple` and `checkbox` modes. Not called for the overflow pill displayed when `maxDisplayedValues` is exceeded. @category appearance */
  renderPill?: (payload: TreeSelectRenderPillPayload) => React.ReactNode;

  /** Show tree connection lines between parent and child nodes @default true @category appearance */
  withLines?: boolean;

  /** Props for the hidden input */
  hiddenInputProps?: Omit<React.ComponentProps<'input'>, 'value'>;

  /** Divider for hidden input values @default ',' */
  hiddenInputValuesDivider?: string;

  /** Props for the ScrollArea in the dropdown */
  scrollAreaProps?: ScrollAreaProps;

  /** `behavior` passed down to `element.scrollIntoView` when options are scrolled into view with keyboard navigation @default 'instant' @category behavior */
  scrollBehavior?: ScrollBehavior;

  /** Controls the default chevron color @category appearance */
  chevronColor?: MantineColor;

  /** Max dropdown height @default 220 @category appearance */
  maxDropdownHeight?: number | string;

  /** Component that renders visible nodes and manages scrolling in place of the dropdown ScrollArea @category behavior */
  virtualizer?: React.ComponentType<ComboboxVirtualizerProps>;

  /** Controlled dropdown state @category state */
  dropdownOpened?: boolean;

  /** Default dropdown state @category state */
  defaultDropdownOpened?: boolean;

  /** Called when dropdown opens @category state */
  onDropdownOpen?: () => void;

  /** Called when dropdown closes @category state */
  onDropdownClose?: () => void;

  /** Props passed to the underlying Combobox */
  comboboxProps?: ComboboxProps;

  /** Clear search on selection change @default true @category behavior */
  clearSearchOnChange?: boolean;

  /** Opens dropdown on focus (searchable mode) @default true @category behavior */
  openOnFocus?: boolean;

  /** aria-label values for the expand/collapse chevron button @category accessibility */
  chevronAriaLabels?: TreeSelectChevronAriaLabels;
}

export type TreeSelectFactory = Factory<{
  props: TreeSelectProps;
  ref: HTMLInputElement;
  stylesNames: TreeSelectStylesNames;
  variant: InputVariant;
  signature: <Mode extends TreeSelectMode = 'single'>(
    props: TreeSelectProps<Mode>
  ) => React.JSX.Element;
}>;

const defaultProps = {
  mode: 'single',
  allowDeselect: true,
  checkedStrategy: 'child',
  maxValues: Infinity,
  hiddenInputValuesDivider: ',',
  clearSearchOnChange: true,
  openOnFocus: true,
  size: 'sm',
  withLines: true,
} satisfies Partial<TreeSelectProps<TreeSelectMode>>;

function getAncestorsToNode(value: string, nodes: TreeNodeData[]): string[] | null {
  for (const node of nodes) {
    if (node.value === value) {
      return [];
    }
    if (Array.isArray(node.children)) {
      const path = getAncestorsToNode(value, node.children);
      if (path !== null) {
        return [node.value, ...path];
      }
    }
  }
  return null;
}

export const TreeSelect = genericFactory<TreeSelectFactory>((_props) => {
  const props = useProps(['Input', 'InputWrapper', 'TreeSelect'], defaultProps as any, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    size,
    data,
    mode,
    value,
    defaultValue,
    onChange,
    checkStrictly,
    checkedStrategy,
    defaultExpandedValues,
    defaultExpandAll,
    expandedValues,
    onExpandedChange,
    expandOnClick,
    searchable,
    searchValue,
    defaultSearchValue,
    onSearchChange,
    filter,
    nothingFoundMessage,
    allowDeselect,
    clearable,
    clearSectionMode,
    clearButtonProps,
    maxValues,
    maxDisplayedValues,
    maxDisplayedValuesContent,
    wrapPills,
    onRemove,
    onClear,
    renderNode,
    renderPill,
    withLines,
    hiddenInputProps,
    hiddenInputValuesDivider,
    scrollAreaProps,
    scrollBehavior,
    chevronColor,
    maxDropdownHeight,
    virtualizer,
    dropdownOpened,
    defaultDropdownOpened,
    onDropdownOpen,
    onDropdownClose,
    comboboxProps,
    clearSearchOnChange,
    openOnFocus,
    chevronAriaLabels,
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
    loading,
    loadingPosition,
    loaderProps,
    name,
    form,
    id,
    placeholder,
    required,
    mod,
    attributes,
    ...others
  } = props;

  const isMulti = mode === 'multiple' || mode === 'checkbox';
  const isCheckbox = mode === 'checkbox';
  const _id = useId(id);
  const { dir } = useDirection();

  const store = useCombobox({
    opened: dropdownOpened,
    defaultOpened: defaultDropdownOpened,
    scrollBehavior,
    onDropdownOpen: () => {
      onDropdownOpen?.();
      store.updateSelectedOptionIndex('active', { scrollIntoView: true });
    },
    onDropdownClose: () => {
      onDropdownClose?.();
      store.resetSelectedOption();
    },
  });

  const initialExpanded = useMemo(() => {
    if (defaultExpandAll) {
      return getTreeExpandedState(data, '*');
    }
    if (defaultExpandedValues) {
      return getTreeExpandedState(data, defaultExpandedValues);
    }
    return getTreeExpandedState(data, []);
  }, []);

  const expandedToRecord = useCallback(
    (values: string[] | undefined): TreeExpandedState | undefined => {
      if (!values) {
        return undefined;
      }
      return getTreeExpandedState(data, values);
    },
    [data]
  );

  const [_expandedState, setExpandedState] = useUncontrolled<TreeExpandedState>({
    value: expandedToRecord(expandedValues),
    defaultValue: initialExpanded,
    finalValue: {},
    onChange: (val) => {
      if (onExpandedChange) {
        onExpandedChange(
          Object.entries(val)
            .filter(([, v]) => v)
            .map(([k]) => k)
        );
      }
    },
  });

  const toggleExpand = useCallback(
    (nodeValue: string) => {
      setExpandedState({ ..._expandedState, [nodeValue]: !_expandedState[nodeValue] });
    },
    [_expandedState]
  );

  const initialSearchValue = useMemo(() => {
    if (mode !== 'single' || !defaultValue) {
      return '';
    }
    const node = findTreeNode(defaultValue as string, data);
    return node ? (typeof node.label === 'string' ? node.label : '') : '';
  }, []);

  const [_searchValue, setSearchValue] = useUncontrolled({
    value: searchValue,
    defaultValue: defaultSearchValue,
    finalValue: initialSearchValue,
    onChange: onSearchChange,
  });

  const handleSearchChange = (val: string) => {
    setSearchValue(val);
    store.resetSelectedOption();
  };

  const [_value, setValue, controlled] = useUncontrolled({
    value: value as any,
    defaultValue: defaultValue as any,
    finalValue: isMulti ? [] : null,
    onChange,
  });

  const initialDataApplied = useRef(data.length > 0);

  useEffect(() => {
    if (initialDataApplied.current || data.length === 0) {
      return;
    }

    initialDataApplied.current = true;

    if (expandedValues === undefined && (defaultExpandAll || defaultExpandedValues)) {
      setExpandedState(getTreeExpandedState(data, defaultExpandAll ? '*' : defaultExpandedValues!));
    }

    if (
      mode === 'single' &&
      typeof _value === 'string' &&
      _value &&
      searchValue === undefined &&
      defaultSearchValue === undefined &&
      _searchValue === ''
    ) {
      const node = findTreeNode(_value, data);
      const label = node && typeof node.label === 'string' ? node.label : '';
      label && setSearchValue(label);
    }
  }, [data]);

  const internalChecked = useMemo(() => {
    if (!isCheckbox || !_value || !Array.isArray(_value)) {
      return [];
    }
    if (checkStrictly) {
      return _value;
    }
    return expandToLeafChecked(_value, data);
  }, [isCheckbox, _value, data, checkStrictly]);

  const filteredData = useMemo(() => {
    if (!searchable || !_searchValue) {
      return data;
    }
    if (mode === 'single' && _value) {
      const node = findTreeNode(_value as string, data);
      if (node && _searchValue === (typeof node.label === 'string' ? node.label : '')) {
        return data;
      }
    }
    return filterTreeData(data, _searchValue, filter);
  }, [data, _searchValue, filter, searchable, mode, _value]);

  const expandedForRender = useMemo(() => {
    if (_searchValue && filteredData !== data) {
      const expanded = { ..._expandedState };
      const expandFilteredParents = (nodes: TreeNodeData[]) => {
        for (const node of nodes) {
          if (Array.isArray(node.children) && node.children.length > 0) {
            expanded[node.value] = true;
            expandFilteredParents(node.children);
          }
        }
      };
      expandFilteredParents(filteredData);
      return expanded;
    }
    return _expandedState;
  }, [filteredData, _expandedState, _searchValue, data]);

  const flatNodes = useMemo(
    () => flattenTreeSelectData(filteredData, expandedForRender),
    [filteredData, expandedForRender]
  );

  const flatNodesRef = useLatestRef(flatNodes);

  const nodeLookup = useMemo(() => {
    const lookup: Record<string, TreeNodeData> = {};
    const walk = (nodes: TreeNodeData[]) => {
      for (const node of nodes) {
        lookup[node.value] = node;
        if (Array.isArray(node.children)) {
          walk(node.children);
        }
      }
    };
    walk(data);
    return lookup;
  }, [data]);

  const getNodeLabel = (nodeValue: string): string => {
    const node = nodeLookup[nodeValue];
    if (!node) {
      return nodeValue;
    }
    return typeof node.label === 'string' ? node.label : nodeValue;
  };

  const getStyles = useStyles<TreeSelectFactory>({
    name: 'TreeSelect',
    classes: {} as any,
    props: props as any,
    classNames,
    styles,
    unstyled,
    attributes,
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<TreeSelectFactory>({
    props,
    styles,
    classNames,
  });

  const {
    styleProps,
    rest: { type, autoComplete, ...rest },
  } = extractStyleProps(others);

  const { targetProps, fieldProps } = useComboboxInputTarget({
    target: isMulti ? 'ComboboxEventsTarget' : 'ComboboxTarget',
    store: comboboxProps?.store ?? store,
    readOnly,
    autoComplete,
  });

  const isNodeDisabled = (nodeValue: string) => !!nodeLookup[nodeValue]?.nodeProps?.disabled;

  const getEnabledChildrenValues = (nodeValue: string) =>
    getLeafValues(nodeValue, data).filter((value) => !isNodeDisabled(value));

  const getNextCheckboxValue = (val: string) => {
    const targets = checkStrictly ? [val] : getEnabledChildrenValues(val);
    if (targets.length === 0) {
      return null;
    }

    const unchecking = targets.every((value) => internalChecked.includes(value));
    const targetSet = new Set(targets);
    const next = unchecking
      ? internalChecked.filter((value) => !targetSet.has(value))
      : [...new Set([...internalChecked, ...targets])];
    const nextValue = checkedToValue(next, data, checkedStrategy!);
    return !unchecking && nextValue.length > (maxValues ?? Infinity) ? null : nextValue;
  };

  const handleOptionSubmit = (val: string) => {
    if (mode === 'single') {
      if (expandOnClick) {
        const node = findTreeNode(val, data);
        if (node && Array.isArray(node.children) && node.children.length > 0) {
          toggleExpand(val);
          return;
        }
      }
      const nextValue = allowDeselect && val === _value ? null : val;
      setValue(nextValue);
      store.closeDropdown();
      if (clearSearchOnChange) {
        handleSearchChange(nextValue ? getNodeLabel(nextValue) : '');
      }
    } else if (mode === 'multiple') {
      if (expandOnClick) {
        const node = findTreeNode(val, data);
        if (node && Array.isArray(node.children) && node.children.length > 0) {
          toggleExpand(val);
          return;
        }
      }
      const arr = (_value as string[]) || [];
      if (arr.includes(val)) {
        setValue(arr.filter((v: string) => v !== val));
        onRemove?.(val);
      } else if (arr.length < (maxValues ?? Infinity)) {
        setValue([...arr, val]);
      } else {
        return;
      }
      if (clearSearchOnChange) {
        setSearchValue('');
      }
    } else if (mode === 'checkbox') {
      if (expandOnClick) {
        const node = findTreeNode(val, data);
        if (node && Array.isArray(node.children) && node.children.length > 0) {
          if (!_expandedState[val]) {
            toggleExpand(val);
          }
        }
      }

      const newValue = getNextCheckboxValue(val);
      if (!newValue) {
        return;
      }
      setValue(newValue);
      if (clearSearchOnChange) {
        setSearchValue('');
      }
    }
  };

  const expandKey = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const collapseKey = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
  const canInteract = !readOnly && !disabled;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);

    if (event.key === ' ' && !searchable && isMulti) {
      event.preventDefault();
      canInteract && store.toggleDropdown();
    }

    if (
      event.key === 'Backspace' &&
      _searchValue.length === 0 &&
      isMulti &&
      !event.defaultPrevented &&
      !event.nativeEvent.isComposing &&
      canInteract
    ) {
      if (!searchable) {
        event.preventDefault();
      }

      const arr = (_value as string[]) || [];
      let removableIndex = arr.length - 1;
      while (removableIndex >= 0 && isNodeDisabled(arr[removableIndex])) {
        removableIndex -= 1;
      }

      if (removableIndex !== -1) {
        removePillValue(arr[removableIndex]);
      }
    }

    if (!canInteract || !store.dropdownOpened) {
      return;
    }

    const index = store.getSelectedOptionIndex();
    if (index < 0 || index >= flatNodesRef.current.length) {
      return;
    }

    const currentNode = flatNodesRef.current[index];

    if (event.key === expandKey) {
      if (currentNode.hasChildren && !currentNode.expanded) {
        event.preventDefault();
        toggleExpand(currentNode.node.value);
      }
    }

    if (event.key === collapseKey) {
      if (currentNode.hasChildren && currentNode.expanded) {
        event.preventDefault();
        toggleExpand(currentNode.node.value);
      } else if (currentNode.parent) {
        event.preventDefault();
        const parentIndex = flatNodesRef.current.findIndex(
          (n) => n.node.value === currentNode.parent
        );
        if (parentIndex >= 0) {
          store.selectOption(parentIndex);
        }
      }
    }
  };

  const controlledValue = controlled ? _value : undefined;

  useEffect(() => {
    if (mode !== 'single' || !searchable) {
      return;
    }
    if (controlledValue === null) {
      handleSearchChange('');
    } else if (typeof controlledValue === 'string') {
      handleSearchChange(getNodeLabel(controlledValue));
    }
  }, [controlledValue]);

  const prevDropdownOpenedRef = useRef(false);
  useEffect(() => {
    if (store.dropdownOpened && !prevDropdownOpenedRef.current && searchable && _value) {
      const targets = Array.isArray(_value) ? _value : [_value];
      const newExpanded = { ..._expandedState };
      let changed = false;
      for (const target of targets) {
        const ancestors = getAncestorsToNode(target as string, data);
        if (ancestors) {
          for (const a of ancestors) {
            if (!newExpanded[a]) {
              newExpanded[a] = true;
              changed = true;
            }
          }
        }
      }
      if (changed) {
        setExpandedState(newExpanded);
        requestAnimationFrame(() => {
          store.updateSelectedOptionIndex('active', { scrollIntoView: true });
        });
      }
    }
    prevDropdownOpenedRef.current = store.dropdownOpened;
  });

  const clearButton = (
    <Combobox.ClearButton
      {...clearButtonProps}
      onClear={() => {
        onClear?.();
        setValue(isMulti ? [] : null);
        handleSearchChange('');
        store.focusTarget();
      }}
    />
  );

  const hasValue = isMulti
    ? Array.isArray(_value) && _value.length > 0
    : _value != null && _value !== '';
  const _clearable = clearable && hasValue && !disabled && !readOnly;

  const singleDisplayLabel = useMemo(() => {
    if (mode !== 'single' || !_value) {
      return '';
    }
    return getNodeLabel(_value as string);
  }, [mode, _value, nodeLookup]);

  const displayValues = useMemo(() => {
    if (!isMulti || !Array.isArray(_value)) {
      return [];
    }
    return _value as string[];
  }, [isMulti, _value]);

  const visiblePills =
    maxDisplayedValues != null ? displayValues.slice(0, maxDisplayedValues) : displayValues;

  const overflowCount =
    maxDisplayedValues != null ? Math.max(0, displayValues.length - maxDisplayedValues) : 0;

  const removePillValue = (item: string) => {
    if (isCheckbox) {
      const childLeaves = checkStrictly ? [item] : getEnabledChildrenValues(item);
      const newInternal = internalChecked.filter((v) => !childLeaves.includes(v));
      setValue(checkedToValue(newInternal, data, checkedStrategy!));
    } else {
      setValue((_value as string[]).filter((v: string) => v !== item));
    }
    onRemove?.(item);
  };

  const pills = visiblePills.map((item, index) => {
    if (renderPill) {
      return (
        <Fragment key={`${item}-${index}`}>
          {renderPill({
            node: nodeLookup[item] ?? { value: item, label: item },
            value: item,
            onRemove: () => removePillValue(item),
            disabled,
            readOnly,
          })}
        </Fragment>
      );
    }

    return (
      <Pill
        key={`${item}-${index}`}
        withRemoveButton={!readOnly && !isNodeDisabled(item)}
        onRemove={() => removePillValue(item)}
        unstyled={unstyled}
        disabled={disabled}
        {...getStyles('pill')}
      >
        {getNodeLabel(item)}
      </Pill>
    );
  });

  if (overflowCount > 0) {
    const overflowContent =
      typeof maxDisplayedValuesContent === 'function'
        ? maxDisplayedValuesContent(overflowCount)
        : maxDisplayedValuesContent || `+${overflowCount} more`;
    pills.push(
      <Pill
        key="__overflow"
        unstyled={unstyled}
        disabled={disabled}
        mod={{ overflow: true }}
        {...getStyles('pill')}
      >
        {overflowContent}
      </Pill>
    );
  }

  const pillDescription = useReadOnlyPillDescription({
    enabled: isMulti && !!readOnly && !disabled && !renderPill && _searchValue === '',
    inputId: _id,
    input: props,
    pills,
  });

  const isEmpty = flatNodes.length === 0;
  const { attributes: comboboxAttributes } = useProps('Combobox', null, {
    attributes,
    ...comboboxProps,
  });
  const optionsLabel = comboboxAttributes?.options?.['aria-label'];
  const fieldLabelId =
    rest['aria-labelledby'] ||
    (rest['aria-label']
      ? undefined
      : getComboboxLabelId({ id: _id, label, labelProps, inputWrapperOrder }));
  const optionsLabelId =
    comboboxAttributes?.options?.['aria-labelledby'] || (optionsLabel ? undefined : fieldLabelId);

  const isSelectedNode = (value: string) =>
    mode === 'single'
      ? _value === value
      : mode === 'multiple'
        ? ((_value as string[]) || []).includes(value)
        : false;

  const isCheckedNode = (value: string) =>
    isCheckbox
      ? checkStrictly
        ? internalChecked.includes(value)
        : isNodeChecked(value, data, internalChecked)
      : false;

  const limitedValues = useMemo(() => {
    const limited = new Set<string>();
    if (!isMulti || maxValues == null || !Number.isFinite(maxValues)) {
      return limited;
    }

    if (mode === 'checkbox') {
      return getLimitedCheckboxValues(
        data,
        internalChecked,
        checkedStrategy!,
        !!checkStrictly,
        maxValues
      );
    }

    if (displayValues.length >= maxValues) {
      const selected = new Set(displayValues);
      for (const { node } of flatNodes) {
        if (
          !selected.has(node.value) &&
          !(expandOnClick && hasLoadedChildren(nodeLookup[node.value]))
        ) {
          limited.add(node.value);
        }
      }
    }
    return limited;
  }, [
    flatNodes,
    displayValues,
    internalChecked,
    data,
    mode,
    maxValues,
    checkedStrategy,
    checkStrictly,
    expandOnClick,
  ]);

  const renderRow = (index: number, virtualProps?: VirtualRowProps) => {
    const flatNode = flatNodes[index];
    const nodeIndeterminate =
      isCheckbox && !checkStrictly
        ? isNodeIndeterminate(flatNode.node.value, data, internalChecked)
        : false;

    return (
      <TreeSelectOption
        virtualProps={virtualProps}
        key={flatNode.node.value}
        node={flatNode.node}
        level={flatNode.level}
        expanded={flatNode.expanded}
        hasChildren={flatNode.hasChildren}
        limited={limitedValues.has(flatNode.node.value)}
        selected={isSelectedNode(flatNode.node.value)}
        checked={isCheckedNode(flatNode.node.value)}
        indeterminate={nodeIndeterminate}
        showCheckbox={isCheckbox}
        isLastChild={flatNode.isLastChild}
        lineGuides={flatNode.lineGuides}
        withLines={!!withLines}
        onToggleExpand={toggleExpand}
        renderNode={renderNode}
        chevronAriaLabels={chevronAriaLabels}
      />
    );
  };

  const renderDropdown = (options: React.ReactNode) => (
    <Combobox.Dropdown hidden={readOnly || disabled}>
      {!isEmpty && (
        <Combobox.Options
          className={classes.optionsWrapper}
          labelledBy={optionsLabelId}
          aria-label={optionsLabel || rest['aria-label']}
          aria-multiselectable={isMulti || undefined}
        >
          {options}
        </Combobox.Options>
      )}
      {!!nothingFoundMessage && (
        <OptionsStatus visible={isEmpty} className={classes.optionsWrapper}>
          <Combobox.Empty>{nothingFoundMessage}</Combobox.Empty>
        </OptionsStatus>
      )}
    </Combobox.Dropdown>
  );

  const optionAttributes = comboboxAttributes?.option;
  const dropdown = virtualizer ? (
    <VirtualDropdown
      virtualizer={virtualizer}
      rows={flatNodes.map(({ node, hasChildren }) => ({
        value: node.value,
        label: getNodeLabel(node.value),
        disabled: node.nodeProps?.disabled || (!hasChildren && limitedValues.has(node.value)),
        active: isSelectedNode(node.value) || isCheckedNode(node.value),
      }))}
      renderRow={renderRow}
    >
      {renderDropdown}
    </VirtualDropdown>
  ) : (
    renderDropdown(
      <ScrollArea.Autosize
        mah={maxDropdownHeight ?? 220}
        type="scroll"
        scrollbarSize="var(--combobox-padding)"
        offsetScrollbars="y"
        {...scrollAreaProps}
      >
        {flatNodes.map((_, index) =>
          renderRow(index, {
            'aria-posinset': optionAttributes?.['aria-posinset'] ?? index + 1,
            'aria-setsize': optionAttributes?.['aria-setsize'] ?? flatNodes.length,
          })
        )}
      </ScrollArea.Autosize>
    )
  );

  if (isMulti) {
    return (
      <>
        <Combobox
          store={store}
          classNames={resolvedClassNames}
          styles={resolvedStyles}
          unstyled={unstyled}
          size={size}
          readOnly={readOnly}
          __staticSelector="TreeSelect"
          attributes={attributes}
          onOptionSubmit={handleOptionSubmit}
          {...comboboxProps}
        >
          <Combobox.DropdownTarget>
            <PillsInput
              {...styleProps}
              __staticSelector="TreeSelect"
              classNames={resolvedClassNames}
              styles={resolvedStyles}
              unstyled={unstyled}
              size={size}
              className={className}
              style={style}
              variant={variant}
              disabled={disabled}
              radius={radius}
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
              rightSectionWidth={rightSectionWidth}
              rightSectionProps={rightSectionProps}
              leftSection={leftSection}
              leftSectionWidth={leftSectionWidth}
              leftSectionPointerEvents={leftSectionPointerEvents}
              leftSectionProps={leftSectionProps}
              loading={loading}
              loadingPosition={loadingPosition}
              loaderProps={loaderProps}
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
              error={error}
              success={success}
              withErrorStyles={withErrorStyles}
              withSuccessStyles={withSuccessStyles}
              __stylesApiProps={{
                ...props,
                rightSectionPointerEvents: rightSectionPointerEvents || 'none',
                multiline: true,
              }}
              pointer={!searchable}
              onClick={() => {
                if (canInteract) {
                  searchable ? store.openDropdown() : store.toggleDropdown();
                }
              }}
              data-expanded={store.dropdownOpened || undefined}
              id={_id}
              required={required}
              mod={mod}
              attributes={attributes}
            >
              <Pill.Group
                wrap={wrapPills}
                attributes={attributes}
                disabled={disabled}
                unstyled={unstyled}
                {...getStyles('pillsList')}
              >
                {pillDescription.pills}
                <Combobox.EventsTarget {...targetProps}>
                  <PillsInput.Field
                    {...rest}
                    id={_id}
                    form={form}
                    required={required && searchable && canInteract && !hasValue}
                    placeholder={placeholder}
                    type={!searchable && !placeholder ? 'hidden' : 'visible'}
                    {...getStyles('inputField')}
                    {...fieldProps}
                    {...pillDescription.fieldProps}
                    unstyled={unstyled}
                    onFocus={(event) => {
                      onFocus?.(event);
                      if (openOnFocus && searchable && canInteract) {
                        store.openDropdown();
                      }
                    }}
                    onBlur={(event) => {
                      onBlur?.(event);
                      store.closeDropdown();
                      handleSearchChange('');
                    }}
                    onKeyDown={handleKeyDown}
                    value={_searchValue}
                    onChange={(event) => {
                      if (isExternalInputChange(event)) {
                        return;
                      }

                      handleSearchChange(event.currentTarget.value);
                      if (searchable) {
                        store.openDropdown();
                      }
                    }}
                    disabled={disabled}
                    readOnly={readOnly || !searchable}
                    pointer={!searchable}
                  />
                </Combobox.EventsTarget>
              </Pill.Group>
            </PillsInput>
          </Combobox.DropdownTarget>
          {dropdown}
        </Combobox>
        <Combobox.HiddenInput
          name={name}
          valuesDivider={hiddenInputValuesDivider}
          value={_value}
          form={form}
          disabled={disabled}
          {...hiddenInputProps}
        />
      </>
    );
  }

  return (
    <>
      <Combobox
        store={store}
        __staticSelector="TreeSelect"
        classNames={resolvedClassNames}
        styles={resolvedStyles}
        unstyled={unstyled}
        readOnly={readOnly}
        size={size}
        attributes={attributes}
        onOptionSubmit={handleOptionSubmit}
        {...comboboxProps}
      >
        <Combobox.Target targetType={searchable ? 'input' : 'button'} {...targetProps}>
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
            __staticSelector="TreeSelect"
            disabled={disabled}
            readOnly={readOnly || !searchable}
            value={searchable ? _searchValue : singleDisplayLabel}
            onChange={(event) => {
              if (isExternalInputChange(event)) {
                return;
              }

              handleSearchChange(event.currentTarget.value);
              store.openDropdown();
            }}
            onFocus={(event) => {
              if (openOnFocus && searchable && canInteract) {
                store.openDropdown();
              }
              onFocus?.(event);
            }}
            onBlur={(event) => {
              store.closeDropdown();
              handleSearchChange(_value ? getNodeLabel(_value as string) : '');
              onBlur?.(event);
            }}
            onClick={(event) => {
              if (canInteract) {
                searchable ? store.openDropdown() : store.toggleDropdown();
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
            loading={loading}
            loadingPosition={loadingPosition}
            loaderProps={loaderProps}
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
        {dropdown}
      </Combobox>
      <Combobox.HiddenInput
        value={_value}
        name={name}
        form={form}
        disabled={disabled}
        {...hiddenInputProps}
      />
    </>
  );
});

TreeSelect.classes = { ...InputBase.classes, ...Combobox.classes };
TreeSelect.displayName = '@mantine/core/TreeSelect';
