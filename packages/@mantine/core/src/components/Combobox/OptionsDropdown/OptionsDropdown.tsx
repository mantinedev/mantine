import { useCallback, useMemo, useState } from 'react';
import cx from 'clsx';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { Primitive } from '../../../core';
import { getRootElement } from '../../../core/utils';
import { CheckIcon } from '../../Checkbox';
import { ScrollArea, ScrollAreaProps } from '../../ScrollArea/ScrollArea';
import { VisuallyHidden } from '../../VisuallyHidden';
import { Combobox } from '../Combobox';
import { useComboboxContext } from '../Combobox.context';
import {
  ComboboxItem,
  ComboboxLikeRenderOptionInput,
  ComboboxParsedItem,
  ComboboxVirtualizerProps,
} from '../Combobox.types';
import type { VirtualOption } from '../use-combobox/virtual-options';
import { defaultOptionsFilter, FilterOptionsInput } from './default-options-filter';
import { isEmptyComboboxData } from './is-empty-combobox-data';
import { isOptionsGroup } from './is-options-group';
import { validateOptions } from './validate-options';
import { VirtualDropdown, type VirtualRowProps } from './VirtualDropdown';
import classes from '../Combobox.module.css';

export type OptionsFilter<Value extends Primitive = string> = (
  input: FilterOptionsInput<Value>
) => ComboboxParsedItem<Value>[];

export interface OptionsGroup {
  group: React.ReactNode;
  items: ComboboxItem<Primitive>[];
}

export type OptionsData = (ComboboxItem<Primitive> | OptionsGroup)[];

interface OptionProps {
  disableUnchecked?: boolean;
  onMaxValues?: (value: Primitive) => void;
  virtualProps?: VirtualRowProps;
  data: ComboboxItem<Primitive> | OptionsGroup;
  withCheckIcon?: boolean;
  withAlignedLabels?: boolean;
  value?: Primitive | Primitive[] | null;
  checkIconPosition?: 'left' | 'right';
  unstyled: boolean | undefined;
  renderOption?: (input: ComboboxLikeRenderOptionInput<any>) => React.ReactNode;
}

function isValueChecked(value: Primitive | Primitive[] | undefined | null, optionValue: Primitive) {
  return Array.isArray(value) ? value.includes(optionValue) : value === optionValue;
}

function Option({
  disableUnchecked,
  onMaxValues,
  virtualProps,
  data,
  withCheckIcon,
  withAlignedLabels,
  value,
  checkIconPosition,
  unstyled,
  renderOption,
}: OptionProps) {
  if (!isOptionsGroup(data)) {
    const checked = isValueChecked(value, data.value);
    const disabledByLimit = disableUnchecked && !checked && !data.disabled;
    const check =
      withCheckIcon &&
      (checked ? (
        <CheckIcon className={classes.optionsDropdownCheckIcon} />
      ) : withAlignedLabels ? (
        <div className={classes.optionsDropdownCheckPlaceholder} />
      ) : null);

    const defaultContent = (
      <>
        {checkIconPosition === 'left' && check}
        <span>{data.label}</span>
        {checkIconPosition === 'right' && check}
      </>
    );

    return (
      <Combobox.Option
        {...virtualProps}
        value={data.value}
        disabled={data.disabled || disabledByLimit}
        onClickCapture={disabledByLimit && onMaxValues ? () => onMaxValues(data.value) : undefined}
        className={cx({ [classes.optionsDropdownOption]: !unstyled })}
        data-reverse={checkIconPosition === 'right' || undefined}
        data-checked={checked || undefined}
        aria-selected={checked}
        active={checked}
      >
        {typeof renderOption === 'function'
          ? renderOption({ option: disabledByLimit ? { ...data, disabled: true } : data, checked })
          : defaultContent}
      </Combobox.Option>
    );
  }

  const options = data.items.map((item) => (
    <Option
      data={item}
      disableUnchecked={disableUnchecked}
      onMaxValues={onMaxValues}
      value={value}
      key={`${item.value}`}
      unstyled={unstyled}
      withCheckIcon={withCheckIcon}
      withAlignedLabels={withAlignedLabels}
      checkIconPosition={checkIconPosition}
      renderOption={renderOption}
    />
  ));

  return <Combobox.Group label={data.group}>{options}</Combobox.Group>;
}

function getLoadingAnnouncement(status: HTMLDivElement, message: string) {
  const dropdown = status.parentElement;
  const empty = status.firstElementChild;

  if (!dropdown || !empty || !status.isConnected) {
    return '';
  }

  if (
    dropdown.closest('[hidden], [inert], [aria-hidden="true"]') ||
    empty.tagName !== 'DIV' ||
    empty.matches('[hidden], [inert], [role], [tabindex], [contenteditable]') ||
    empty.getAttributeNames().some((name) => name.startsWith('aria-'))
  ) {
    return null;
  }

  if (!message || dropdown.style.display === 'none' || dropdown.style.visibility === 'hidden') {
    return '';
  }

  if (empty.checkVisibility) {
    return empty.checkVisibility({ visibilityProperty: true }) ? message : '';
  }

  const style = getComputedStyle(empty);
  return style.visibility === 'hidden' || style.display === 'none' ? '' : message;
}

function useLoadingStatus(
  opened: boolean,
  loading: boolean | undefined,
  message: React.ReactNode,
  hidden: boolean
) {
  const [loadingOnOpen, setLoadingOnOpen] = useState(!!loading);
  const [status, setStatus] = useState<HTMLDivElement | null>(null);
  const [announcement, setAnnouncement] = useState<string | null>('');
  const enabled = loadingOnOpen && typeof message === 'string' && !!message;

  useIsomorphicEffect(() => {
    if (!opened) {
      setLoadingOnOpen(!!loading);
    }
  }, [opened, loading]);

  useIsomorphicEffect(() => {
    if (!enabled || !status) {
      setAnnouncement('');
      return;
    }

    const update = () =>
      setAnnouncement(getLoadingAnnouncement(status, opened && !hidden ? message : ''));
    update();
    if (opened && !hidden && status.parentElement) {
      const observer = new MutationObserver(update);
      observer.observe(status.parentElement, { attributes: true });
      return () => observer.disconnect();
    }
  });

  return {
    ref: enabled ? setStatus : undefined,
    announcement: enabled ? announcement : null,
  };
}

function LoadingStatus({ message }: { message: string }) {
  return (
    <span
      role="status"
      aria-live="polite"
      style={{
        position: 'absolute',
        width: 1,
        height: 1,
        overflow: 'hidden',
        clipPath: 'inset(50%)',
        whiteSpace: 'nowrap',
      }}
    >
      {message}
    </span>
  );
}

export interface OptionsDropdownProps {
  disableUnchecked?: boolean;
  onMaxValues?: (value: Primitive) => void;
  virtualizer?: React.ComponentType<ComboboxVirtualizerProps>;
  beforeOptions?: React.ReactNode;
  data: OptionsData;
  filter: OptionsFilter<Primitive> | undefined;
  search: string | undefined;
  limit: number | undefined;
  withScrollArea: boolean | undefined;
  maxDropdownHeight: number | string | undefined;
  /** Overrides `floatingHeight` from the `Combobox` context, used by `Combobox`-based components */
  floatingHeight?: 'viewport';
  hidden?: boolean;
  hiddenWhenEmpty?: boolean;
  loading?: boolean;
  filterOptions?: boolean;
  withCheckIcon?: boolean;
  withAlignedLabels?: boolean;
  value?: Primitive | Primitive[] | null;
  checkIconPosition?: 'left' | 'right';
  nothingFoundMessage?: React.ReactNode;
  unstyled: boolean | undefined;
  labelId: string | undefined;
  fallbackLabelId?: string;
  'aria-label': string | undefined;
  multiple?: boolean;
  renderOption?: (input: ComboboxLikeRenderOptionInput<any>) => React.ReactNode;
  scrollAreaProps: ScrollAreaProps | undefined;
}

export function OptionsDropdown({
  disableUnchecked,
  onMaxValues,
  virtualizer,
  beforeOptions,
  data,
  hidden,
  hiddenWhenEmpty,
  loading,
  filter,
  search,
  limit,
  maxDropdownHeight,
  floatingHeight,
  withScrollArea = true,
  filterOptions = true,
  withCheckIcon = false,
  withAlignedLabels = false,
  value,
  checkIconPosition,
  nothingFoundMessage,
  unstyled,
  labelId,
  fallbackLabelId,
  renderOption,
  scrollAreaProps,
  'aria-label': ariaLabel,
  multiple,
}: OptionsDropdownProps) {
  const ctx = useComboboxContext();
  const [missingLabel, setMissingLabel] = useState(false);
  const resolveLabel = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !labelId || !fallbackLabelId || !ctx.store.dropdownOpened) {
        return;
      }

      const root = getRootElement(node);
      const ids = labelId.split(/[ \t\n\f\r]+/);
      const update = () => setMissingLabel(!ids.some((id) => root.getElementById(id)));
      update();
      const observer = new MutationObserver(update);
      observer.observe(root, { childList: true, subtree: true, attributeFilter: ['id'] });
      return () => observer.disconnect();
    },
    [labelId, fallbackLabelId, ctx.store.dropdownOpened]
  );
  const attributes: React.ComponentProps<'div'> | undefined = fallbackLabelId
    ? ctx.getStyles('options')
    : undefined;
  const optionsRef = useMergedRef(attributes?.ref, resolveLabel);
  const filteredData = useMemo(() => {
    validateOptions(data);
    return typeof search === 'string'
      ? (filter || defaultOptionsFilter)({
          options: data,
          search: filterOptions ? search : '',
          limit: limit ?? Infinity,
        })
      : data;
  }, [data, filter, search, filterOptions, limit]);
  const isEmpty = isEmptyComboboxData(filteredData);
  const dropdownHidden = hidden || (hiddenWhenEmpty && isEmpty);
  const { ref, announcement } = useLoadingStatus(
    ctx.store.dropdownOpened,
    loading,
    nothingFoundMessage,
    !!dropdownHidden || !isEmpty
  );

  const optionProps = {
    disableUnchecked,
    onMaxValues,
    withCheckIcon,
    withAlignedLabels,
    value,
    checkIconPosition,
    unstyled,
    renderOption,
  };
  const renderDropdown = (options: React.ReactNode) => (
    <Combobox.Dropdown hidden={dropdownHidden} data-composed>
      {beforeOptions}
      {!hidden && (!isEmpty || !!beforeOptions) && (
        <Combobox.Options
          {...(fallbackLabelId && { ref: optionsRef })}
          labelledBy={missingLabel && fallbackLabelId ? fallbackLabelId : labelId}
          aria-label={ariaLabel}
          aria-busy={loading || undefined}
          aria-multiselectable={multiple || undefined}
        >
          {withScrollArea && !virtualizer ? (
            <ScrollArea.Autosize
              mah={
                (floatingHeight ?? ctx.floatingHeight) === 'viewport'
                  ? 'var(--combobox-floating-options-max-height)'
                  : (maxDropdownHeight ?? 220)
              }
              type="scroll"
              scrollbarSize="var(--combobox-padding)"
              offsetScrollbars="y"
              {...scrollAreaProps}
            >
              {options}
            </ScrollArea.Autosize>
          ) : (
            options
          )}
        </Combobox.Options>
      )}
      {!!nothingFoundMessage && (
        <div
          ref={ref}
          role="status"
          aria-live="polite"
          aria-hidden={announcement !== null || undefined}
        >
          {isEmpty && (
            <Combobox.Empty onMouseDown={(event) => event.preventDefault()}>
              {nothingFoundMessage}
            </Combobox.Empty>
          )}
        </div>
      )}
    </Combobox.Dropdown>
  );

  const dropdown = (options: React.ReactNode) => (
    <>
      {renderDropdown(options)}
      {announcement !== null && <LoadingStatus message={announcement} />}
    </>
  );

  if (virtualizer) {
    const checkedValues = Array.isArray(value) ? new Set(value) : null;
    const rows: (
      | (VirtualOption & { data: ComboboxItem<Primitive>; groupLabel?: React.ReactNode })
      | { group: React.ReactNode }
    )[] = [];
    const addOption = (item: ComboboxItem<Primitive>, groupLabel?: React.ReactNode) => {
      const active = checkedValues ? checkedValues.has(item.value) : value === item.value;
      rows.push({
        value: item.value,
        label: item.label,
        disabled: item.disabled || (disableUnchecked && !active),
        active,
        data: item,
        groupLabel,
      });
    };
    filteredData.forEach((item) => {
      if (isOptionsGroup(item)) {
        if (item.items.length > 0) {
          rows.push({ group: item.group });
          item.items.forEach((option) => addOption(option, item.group));
        }
      } else {
        addOption(item);
      }
    });
    return (
      <VirtualDropdown
        rows={rows}
        virtualizer={virtualizer}
        renderRow={(index, virtualProps) => {
          const row = rows[index];
          if ('group' in row) {
            return (
              <div {...ctx.getStyles('groupLabel')} aria-hidden>
                {row.group}
              </div>
            );
          }
          const option = (
            <Option
              key={`${row.value}`}
              {...optionProps}
              data={row.data}
              virtualProps={virtualProps}
            />
          );
          if (row.groupLabel == null) {
            return option;
          }
          return typeof row.groupLabel === 'string' ? (
            <div role="group" aria-label={row.groupLabel}>
              {option}
            </div>
          ) : (
            <div role="group" aria-labelledby={`${virtualProps.id}-group`}>
              <VisuallyHidden id={`${virtualProps.id}-group`}>{row.groupLabel}</VisuallyHidden>
              {option}
            </div>
          );
        }}
      >
        {dropdown}
      </VirtualDropdown>
    );
  }

  return dropdown(
    filteredData.map((item, index) => (
      <Option
        {...optionProps}
        data={item}
        key={
          isOptionsGroup(item)
            ? `group-${typeof item.group === 'string' ? item.group : index}`
            : `${item.value}`
        }
      />
    ))
  );
}
