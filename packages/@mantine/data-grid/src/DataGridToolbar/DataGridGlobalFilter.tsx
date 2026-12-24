import { useState } from 'react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  TextInput,
  TextInputProps,
  useProps,
} from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import { useDataGridContext } from '../DataGrid.context';
import { registerGlobalFilterDraft } from '../hooks/global-filter-drafts';
import classes from '../DataGrid.module.css';

export type DataGridGlobalFilterStylesNames = 'globalFilter';

export interface DataGridGlobalFilterProps
  extends BoxProps, CompoundStylesApiProps<DataGridGlobalFilterFactory>, ElementProps<'div'> {
  /** Placeholder text for the search input, `labels.globalFilterPlaceholder` by default */
  placeholder?: string;

  /** Delay in milliseconds after the last keystroke before applying the global filter @default 0 */
  debounceDelay?: number;

  /** Props passed down to the `TextInput` component, `size` defaults to the compact toolbar control size */
  textInputProps?: Partial<TextInputProps>;
}

export type DataGridGlobalFilterFactory = Factory<{
  props: DataGridGlobalFilterProps;
  ref: HTMLDivElement;
  stylesNames: DataGridGlobalFilterStylesNames;
  compound: true;
}>;

const defaultProps = {
  debounceDelay: 0,
} satisfies Partial<DataGridGlobalFilterProps>;

export const DataGridGlobalFilter = factory<DataGridGlobalFilterFactory>((props) => {
  const {
    className,
    style,
    classNames,
    styles,
    placeholder,
    debounceDelay,
    textInputProps,
    ...others
  } = useProps('DataGridGlobalFilter', defaultProps, props);

  const ctx = useDataGridContext();
  const { globalFilter, setGlobalFilter } = ctx.store;
  const tableStore = ctx.table.store;
  const [draft, setDraft] = useState<{ value: string; base: unknown; store: object } | null>(null);

  useIsomorphicEffect(() => {
    if (!draft) {
      return;
    }

    if (!Object.is(draft.base, globalFilter) || draft.store !== tableStore) {
      setDraft(null);
      return;
    }

    if (debounceDelay <= 0) {
      setDraft(null);
      setGlobalFilter(draft.value);
      return;
    }

    const timer = window.setTimeout(() => setGlobalFilter(draft.value), debounceDelay);
    const unregister = registerGlobalFilterDraft(tableStore, () => {
      window.clearTimeout(timer);
      setDraft(null);
    });

    return () => {
      window.clearTimeout(timer);
      unregister();
    };
  }, [draft, globalFilter, tableStore, setGlobalFilter, debounceDelay]);

  return (
    <Box {...ctx.getStyles('globalFilter', { className, classNames, style, styles })} {...others}>
      <TextInput
        size="grid-toolbar"
        {...textInputProps}
        value={draft?.value ?? (globalFilter as string) ?? ''}
        onChange={(event) => {
          textInputProps?.onChange?.(event);
          const value = event.currentTarget.value;
          if (debounceDelay > 0) {
            setDraft({ value, base: tableStore.state.globalFilter, store: tableStore });
          } else {
            setGlobalFilter(value);
          }
        }}
        placeholder={placeholder ?? ctx.labels.globalFilterPlaceholder}
        aria-label={
          textInputProps?.['aria-label'] ?? placeholder ?? ctx.labels.globalFilterPlaceholder
        }
      />
    </Box>
  );
});

DataGridGlobalFilter.classes = classes;
DataGridGlobalFilter.displayName = '@mantine/data-grid/DataGridGlobalFilter';
