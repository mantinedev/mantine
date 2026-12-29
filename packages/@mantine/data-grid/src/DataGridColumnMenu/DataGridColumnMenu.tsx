import React from 'react';
import { Column } from '@tanstack/react-table';
import {
  ActionIcon,
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  Menu,
  MenuProps,
  rem,
  useDirection,
  useMenuContext,
  usePopoverContext,
  useProps,
} from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import { useDataGridContext } from '../DataGrid.context';
import { canReorderColumn, getReorderNeighbours, moveColumn } from '../DataGridHeader/move-column';
import {
  isFocusedKeyboardClick,
  queryOwned,
  restoreGridFocus,
  SCROLL_CONTAINER_SELECTOR,
  useGridFocusOnRemoval,
} from '../hooks/grid-dom';
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ClearSortIcon,
  EyeOffIcon,
  GroupIcon,
  KebabIcon,
  PinIcon,
  PinOffIcon,
  ResetSizeIcon,
  UngroupIcon,
} from '../icons';
import type { DataGridFeatures } from '../table-features';
import classes from '../DataGrid.module.css';

export type DataGridColumnMenuStylesNames = 'columnMenu';

export interface DataGridColumnMenuProps
  extends BoxProps, CompoundStylesApiProps<DataGridColumnMenuFactory>, ElementProps<'div'> {
  /** Column instance from `@tanstack/react-table` */
  column: Column<DataGridFeatures, any, unknown>;

  /** Props passed to the internal Menu component */
  menuProps?: Partial<MenuProps>;

  /** Additional menu items rendered after the built-in items, separated by a divider */
  children?: React.ReactNode;
}

export type DataGridColumnMenuFactory = Factory<{
  props: DataGridColumnMenuProps;
  ref: HTMLDivElement;
  stylesNames: DataGridColumnMenuStylesNames;
  compound: true;
}>;

const defaultProps = {} satisfies Partial<DataGridColumnMenuProps>;

const kebabVars = () => ({
  root: {
    '--ai-size': `calc(var(--dg-icon-size) + ${rem(4)})`,
    '--ai-radius': 'var(--mantine-radius-sm)',
    '--ai-color': 'var(--mantine-color-text)',
    '--ai-hover': 'var(--dg-hover-color)',
    '--ai-hover-color': 'var(--mantine-color-text)',
  },
});

const stopPropagation = (event: React.SyntheticEvent) => event.stopPropagation();

function ColumnMenuDropdown({
  labelId: headerId,
  children,
}: {
  labelId?: string;
  children: React.ReactNode;
}) {
  const menu = useMenuContext();
  const popover = usePopoverContext();
  const defaults = useProps(['PopoverDropdown', 'MenuDropdown'], null, {});
  const labelId = 'aria-describedby' in defaults ? undefined : headerId;
  const [descriptionId, setDescriptionId] = React.useState<string>();

  useIsomorphicEffect(() => {
    const target = menu.targetRef.current;
    const dropdown = menu.dropdownRef.current;
    const root = target?.getRootNode() as Document | ShadowRoot | undefined;
    if (
      !labelId ||
      /\s/.test(labelId) ||
      !target?.isConnected ||
      !dropdown?.isConnected ||
      !root ||
      root !== dropdown.getRootNode() ||
      !popover.withRoles ||
      dropdown.getAttribute('role') !== 'menu' ||
      dropdown.getAttribute('aria-labelledby') !== target.id ||
      target.getAttribute('aria-describedby') !== labelId ||
      dropdown.matches('[aria-label], [aria-description], [title]')
    ) {
      setDescriptionId(undefined);
      return;
    }

    const label = root.getElementById(labelId);
    const escapedId = globalThis.CSS?.escape?.(labelId);
    const matches = escapedId
      ? root.querySelectorAll(`#${escapedId}`)
      : Array.from(root.querySelectorAll('[id]')).filter((node) => node.id === labelId);
    setDescriptionId(
      label && matches.length === 1 && target.closest('th, [role="columnheader"]')?.contains(label)
        ? labelId
        : undefined
    );
  });

  return (
    <Menu.Dropdown aria-describedby={descriptionId === labelId ? descriptionId : undefined}>
      {children}
    </Menu.Dropdown>
  );
}

function restoreColumnFocus(container: HTMLElement, index: number) {
  const menus = queryOwned(container, '[data-dg-column-menu]');
  restoreGridFocus([
    ...menus.slice(index),
    ...menus.slice(0, index).reverse(),
    ...queryOwned(
      container,
      '[data-row-id][tabindex="0"], [data-row-id] [data-column-id][tabindex="0"]'
    ),
  ]);
}

export const DataGridColumnMenu = factory<DataGridColumnMenuFactory>((props) => {
  const {
    className,
    style,
    classNames,
    styles,
    column,
    menuProps,
    children,
    __descriptionId,
    ...others
  } = useProps(
    'DataGridColumnMenu',
    defaultProps,
    props as typeof props & { __descriptionId?: string }
  );

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const onRemoval = useGridFocusOnRemoval(column.getIsVisible());
  const ctx = useDataGridContext();
  const { labels, table } = ctx;
  const { dir } = useDirection();

  const canSort = ctx.withSorting && column.getCanSort();
  const isSorted = column.getIsSorted();
  const canHide = ctx.withColumnVisibility && column.getCanHide();
  const canPin = ctx.withColumnPinning && column.getCanPin();
  const isPinned = column.getIsPinned();
  const canGroup = ctx.withGrouping && column.getCanGroup();
  const isGrouped = column.getIsGrouped();
  const canResize = ctx.withColumnResizing && column.getCanResize();
  const canMove = ctx.withColumnReorder && canReorderColumn(column, ctx.store.groupedColumnsFirst);
  const neighbours = canMove
    ? getReorderNeighbours(column, table, ctx.store.groupedColumnsFirst)
    : {};
  const leftNeighbour = dir === 'rtl' ? neighbours.next : neighbours.previous;
  const rightNeighbour = dir === 'rtl' ? neighbours.previous : neighbours.next;
  const leftPin = dir === 'rtl' ? 'end' : 'start';
  const rightPin = dir === 'rtl' ? 'start' : 'end';
  const customItems = ctx.columnMenuItems?.(column);

  const hasSortItems = canSort;
  const hasPlacementItems = canMove || canPin || canHide;
  const hasGroupItems = canGroup || isGrouped || canResize;
  const hasCustomItems = customItems !== undefined && customItems !== null && customItems !== false;
  const hasChildren = children !== undefined && children !== null && children !== false;

  if (!hasSortItems && !hasPlacementItems && !hasGroupItems && !hasCustomItems && !hasChildren) {
    return null;
  }

  const sections: React.ReactNode[] = [];

  if (hasSortItems) {
    sections.push(
      <React.Fragment key="sort">
        <Menu.Item leftSection={<ArrowUpIcon />} onClick={() => column.toggleSorting(false)}>
          {labels.columnMenuSortAsc}
        </Menu.Item>
        <Menu.Item leftSection={<ArrowDownIcon />} onClick={() => column.toggleSorting(true)}>
          {labels.columnMenuSortDesc}
        </Menu.Item>
        {isSorted && (
          <Menu.Item leftSection={<ClearSortIcon />} onClick={() => column.clearSorting()}>
            {labels.columnMenuClearSort}
          </Menu.Item>
        )}
      </React.Fragment>
    );
  }

  if (hasPlacementItems) {
    sections.push(
      <React.Fragment key="placement">
        {canMove && (
          <>
            <Menu.Item
              leftSection={<ArrowLeftIcon />}
              disabled={!leftNeighbour}
              onClick={() =>
                leftNeighbour &&
                moveColumn(table, column.id, leftNeighbour.id, dir === 'rtl' ? 'end' : 'start')
              }
            >
              {labels.columnMenuMoveLeft}
            </Menu.Item>
            <Menu.Item
              leftSection={<ArrowRightIcon />}
              disabled={!rightNeighbour}
              onClick={() =>
                rightNeighbour &&
                moveColumn(table, column.id, rightNeighbour.id, dir === 'rtl' ? 'start' : 'end')
              }
            >
              {labels.columnMenuMoveRight}
            </Menu.Item>
          </>
        )}
        {canPin && isPinned !== leftPin && (
          <Menu.Item leftSection={<PinIcon />} onClick={() => column.pin(leftPin)}>
            {labels.columnMenuPinLeft}
          </Menu.Item>
        )}
        {canPin && isPinned !== rightPin && (
          <Menu.Item leftSection={<PinIcon />} onClick={() => column.pin(rightPin)}>
            {labels.columnMenuPinRight}
          </Menu.Item>
        )}
        {canPin && isPinned && (
          <Menu.Item leftSection={<PinOffIcon />} onClick={() => column.pin(false)}>
            {labels.columnMenuUnpin}
          </Menu.Item>
        )}
        {canHide && (
          <Menu.Item
            leftSection={<EyeOffIcon />}
            onClick={(event) => {
              const trigger = triggerRef.current;
              const container = isFocusedKeyboardClick(event)
                ? trigger?.closest<HTMLElement>(SCROLL_CONTAINER_SELECTOR)
                : null;
              const index =
                container && trigger
                  ? queryOwned(container, '[data-dg-column-menu]').indexOf(trigger)
                  : -1;

              if (trigger && container && index !== -1) {
                onRemoval(trigger, () => {
                  if (container.isConnected && !column.getIsVisible()) {
                    restoreColumnFocus(container, index);
                  }
                });
              }

              column.toggleVisibility(false);
            }}
          >
            {labels.columnMenuHide}
          </Menu.Item>
        )}
      </React.Fragment>
    );
  }

  if (hasGroupItems) {
    sections.push(
      <React.Fragment key="group">
        {canGroup && !isGrouped && (
          <Menu.Item leftSection={<GroupIcon />} onClick={() => column.toggleGrouping()}>
            {labels.columnMenuGroupBy}
          </Menu.Item>
        )}
        {isGrouped && (
          <Menu.Item leftSection={<UngroupIcon />} onClick={() => column.toggleGrouping()}>
            {labels.columnMenuUngroup}
          </Menu.Item>
        )}
        {canResize && (
          <Menu.Item leftSection={<ResetSizeIcon />} onClick={() => column.resetSize()}>
            {labels.columnMenuResetSize}
          </Menu.Item>
        )}
      </React.Fragment>
    );
  }

  if (hasCustomItems) {
    sections.push(<React.Fragment key="custom">{customItems}</React.Fragment>);
  }

  if (hasChildren) {
    sections.push(<React.Fragment key="children">{children}</React.Fragment>);
  }

  return (
    <Box
      {...ctx.getStyles('columnMenu', { className, classNames, style, styles })}
      onPointerDown={stopPropagation}
      onClick={stopPropagation}
      {...others}
    >
      <Menu withinPortal position="bottom-end" {...menuProps}>
        <Menu.Target>
          <ActionIcon
            ref={triggerRef}
            data-dg-column-menu
            variant="subtle"
            aria-label={labels.columnMenu}
            aria-describedby={__descriptionId}
            vars={kebabVars}
          >
            <KebabIcon />
          </ActionIcon>
        </Menu.Target>
        <ColumnMenuDropdown labelId={__descriptionId}>
          {sections.map((section, index) => (
            <React.Fragment key={index}>
              {index > 0 && <Menu.Divider />}
              {section}
            </React.Fragment>
          ))}
        </ColumnMenuDropdown>
      </Menu>
    </Box>
  );
});

DataGridColumnMenu.classes = classes;
DataGridColumnMenu.displayName = '@mantine/data-grid/DataGridColumnMenu';
