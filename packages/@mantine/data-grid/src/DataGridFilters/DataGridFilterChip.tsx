import { useRef } from 'react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  Popover,
  PopoverProps,
  UnstyledButton,
  useProps,
} from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import { useDataGridContext } from '../DataGrid.context';
import { isFocusedKeyboardClick, restoreGridFocus } from '../hooks/grid-dom';
import { ChipCloseIcon, ChipPlusIcon } from '../icons';
import classes from '../DataGrid.module.css';

export type DataGridFilterChipStylesNames =
  | 'filterChip'
  | 'filterChipControl'
  | 'filterChipLabel'
  | 'filterChipOperator'
  | 'filterChipValue'
  | 'filterChipClear'
  | 'filterChipDropdown';

export interface DataGridFilterChipProps
  extends BoxProps, CompoundStylesApiProps<DataGridFilterChipFactory>, ElementProps<'div'> {
  /** Name of the filter, usually the column label */
  label?: React.ReactNode;

  /** Operator rendered between the label and the value while the chip is active, for example `contains` */
  operator?: React.ReactNode;

  /** Current filter value rendered while the chip is active */
  value?: React.ReactNode;

  /** Whether the filter is set, by default `true` when `value` is not empty */
  active?: boolean;

  /** Content rendered before the label, by default a plus icon while the chip is not active */
  leftSection?: React.ReactNode;

  /** Called when the clear button is clicked, the button is rendered only while the chip is active */
  onClear?: () => void;

  /** Disables the chip */
  disabled?: boolean;

  /** Props passed down to the control button */
  controlProps?: ElementProps<'button'> & DataAttributes;

  /** Props passed down to the clear button */
  clearButtonProps?: ElementProps<'button'> & DataAttributes;

  /** Props passed down to the `Popover` component */
  popoverProps?: Partial<PopoverProps>;

  /** Filter editor rendered in the popover, without it the control is a plain button */
  children?: React.ReactNode;
}

export type DataGridFilterChipFactory = Factory<{
  props: DataGridFilterChipProps;
  ref: HTMLDivElement;
  stylesNames: DataGridFilterChipStylesNames;
  compound: true;
}>;

const isEmptyNode = (value: React.ReactNode) =>
  value === undefined || value === null || value === '' || value === false;

export function useFilterClearButton(
  visible: boolean,
  props?: Pick<React.DOMAttributes<HTMLButtonElement>, 'onClick' | 'onBlur'>,
  onClear?: () => void
) {
  const groupRef = useRef<HTMLElement | null>(null);

  useIsomorphicEffect(() => {
    const group = groupRef.current;
    groupRef.current = null;

    if (visible || !group) {
      return;
    }

    restoreGridFocus(group.querySelectorAll<HTMLButtonElement>('[data-dg-filter-control]'));
  }, [visible]);

  return {
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      groupRef.current = isFocusedKeyboardClick(event) ? event.currentTarget.parentElement : null;
      props?.onClick?.(event);
      onClear?.();
    },
    onBlur: (event: React.FocusEvent<HTMLButtonElement>) => {
      groupRef.current = null;
      props?.onBlur?.(event);
    },
  };
}

export const DataGridFilterChip = factory<DataGridFilterChipFactory>((props) => {
  const {
    className,
    style,
    classNames,
    styles,
    label,
    operator,
    value,
    active: activeProp,
    leftSection,
    onClear,
    disabled,
    controlProps,
    clearButtonProps,
    popoverProps,
    children,
    ...others
  } = useProps('DataGridFilterChip', null, props);

  const ctx = useDataGridContext();
  const active = activeProp ?? !isEmptyNode(value);
  const showClear = active && !!onClear;
  const clearHandlers = useFilterClearButton(showClear, clearButtonProps, onClear);
  const stylesApi = { classNames, styles };

  const control = (
    <UnstyledButton
      disabled={disabled}
      data-dg-filter-control
      {...controlProps}
      {...ctx.getStyles('filterChipControl', {
        ...stylesApi,
        className: controlProps?.className,
      })}
    >
      {leftSection ?? (!active && <ChipPlusIcon />)}
      {!isEmptyNode(label) && <span {...ctx.getStyles('filterChipLabel', stylesApi)}>{label}</span>}
      {active && !isEmptyNode(operator) && (
        <span {...ctx.getStyles('filterChipOperator', stylesApi)}>{operator}</span>
      )}
      {active && !isEmptyNode(value) && (
        <span {...ctx.getStyles('filterChipValue', stylesApi)}>{value}</span>
      )}
    </UnstyledButton>
  );

  return (
    <Box
      {...ctx.getStyles('filterChip', { className, style, ...stylesApi })}
      data-active={active || undefined}
      data-disabled={disabled || undefined}
      {...others}
    >
      {children ? (
        <Popover
          position="bottom-start"
          offset={6}
          shadow="md"
          trapFocus
          disabled={disabled}
          {...popoverProps}
        >
          <Popover.Target toggleOnPress>{control}</Popover.Target>
          <Popover.Dropdown
            {...ctx.getStyles('filterChipDropdown', {
              ...stylesApi,
              style: { fontSize: `var(--mantine-font-size-${ctx.store.controlSize})` },
            })}
          >
            {children}
          </Popover.Dropdown>
        </Popover>
      ) : (
        control
      )}
      {showClear && (
        <UnstyledButton
          aria-label={ctx.labels.clearFilter}
          disabled={disabled}
          {...clearButtonProps}
          {...ctx.getStyles('filterChipClear', {
            ...stylesApi,
            className: clearButtonProps?.className,
          })}
          {...clearHandlers}
        >
          <ChipCloseIcon />
        </UnstyledButton>
      )}
    </Box>
  );
});

DataGridFilterChip.classes = classes;
DataGridFilterChip.displayName = '@mantine/data-grid/DataGridFilterChip';
