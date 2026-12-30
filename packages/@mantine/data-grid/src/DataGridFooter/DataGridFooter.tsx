import { createContext, ReactNode, use } from 'react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  Pagination,
  PaginationProps,
  Select,
  SelectProps,
  useProps,
} from '@mantine/core';
import { useDataGridContext } from '../DataGrid.context';
import { formatLabel, renderLabel } from '../format-label';
import { getSelectedCount } from '../get-selected-count';
import { hasUnknownPageCount } from '../has-unknown-page-count';
import classes from '../DataGrid.module.css';

const PAGE_SIZE_SELECT_WIDTH = { xs: 110, sm: 122, md: 138 } as const;

export const GridLiveRegionContext = createContext(false);

export function hasLiveRegion(props: object) {
  return (
    ('aria-live' in props && props['aria-live'] != null) ||
    ('role' in props &&
      typeof props.role === 'string' &&
      props.role
        .toLowerCase()
        .split(/\s+/)
        .some((role) => ['status', 'alert', 'log', 'timer', 'marquee'].includes(role)))
  );
}

export type DataGridFooterStylesNames =
  | 'footer'
  | 'footerStatus'
  | 'footerPageSize'
  | 'footerPagination';

export interface DataGridFooterProps
  extends BoxProps, CompoundStylesApiProps<DataGridFooterFactory>, ElementProps<'div'> {
  /** Status text format: `compact` renders `1–10 of 20`, `long` renders `Showing 1–10 of 20 · 2 selected`, @default 'compact' */
  statusFormat?: 'compact' | 'long';

  /** Pagination controls: `pages` renders page buttons, `arrows` renders a page label with previous / next controls, `none` renders the status only; resolved to `none` when the store has no pagination, @default 'pages' */
  pagination?: 'pages' | 'arrows' | 'none';

  /** Determines whether pagination controls are hidden while all rows fit on one page; the page size select is hidden too when no option would change that, @default true */
  hideWithOnePage?: boolean;

  /** Determines whether the page size select is rendered, @default true */
  withPageSize?: boolean;

  /** Options of the page size select, the current page size is always included, @default [10, 25, 50, 100] */
  pageSizeOptions?: number[];

  /** Props passed down to the page size `Select` component */
  selectProps?: Partial<SelectProps>;

  /** Props passed down to the `Pagination` component */
  paginationProps?: Partial<PaginationProps>;

  /** Replaces the default status, page size select and pagination */
  children?: ReactNode;
}

export type DataGridFooterFactory = Factory<{
  props: DataGridFooterProps;
  ref: HTMLDivElement;
  stylesNames: DataGridFooterStylesNames;
  compound: true;
}>;

const defaultProps = {
  statusFormat: 'compact',
  pagination: 'pages',
  hideWithOnePage: true,
  withPageSize: true,
  pageSizeOptions: [10, 25, 50, 100],
} satisfies Partial<DataGridFooterProps>;

export const DataGridFooter = factory<DataGridFooterFactory>((props) => {
  const {
    className,
    style,
    classNames,
    styles,
    statusFormat,
    pagination,
    hideWithOnePage,
    withPageSize,
    pageSizeOptions,
    selectProps,
    paginationProps,
    children,
    ...others
  } = useProps('DataGridFooter', defaultProps, props);

  const ctx = useDataGridContext();
  const gridHasLiveRegion = use(GridLiveRegionContext);
  const { table, labels, store } = ctx;
  const total = table.getRowCount();
  const { pageIndex, pageSize } = store.pagination;
  const page = pageIndex + 1;
  const selectedCount = ctx.withRowSelection ? getSelectedCount(store.rowSelection) : 0;
  const withoutRowTotal =
    ctx.withPagination && !!table.options.manualPagination && table.options.rowCount === undefined;
  const unknownPageCount = ctx.withPagination && hasUnknownPageCount(table);
  const pageCount = unknownPageCount
    ? page + (table.getCoreRowModel().rows.length >= pageSize ? 1 : 0)
    : table.getPageCount();
  const singlePage = ctx.withPagination && hideWithOnePage && page === 1 && pageCount <= 1;
  const resolvedPagination =
    !ctx.withPagination || singlePage
      ? 'none'
      : unknownPageCount && pagination === 'pages'
        ? 'arrows'
        : pagination;
  const pageLabel = unknownPageCount
    ? renderLabel(labels.footerPageUnknownTotal, { page })
    : renderLabel(labels.footerPage, { page, total: pageCount });

  let statusText: ReactNode;
  if (withoutRowTotal) {
    statusText = pageLabel;
  } else if (total === 0 || !ctx.withPagination || singlePage) {
    statusText = renderLabel(total === 1 ? labels.footerRowsOne : labels.footerRows, {
      count: total,
    });
  } else {
    const from = pageIndex * pageSize + 1;
    const to = Math.min(from + pageSize - 1, total);
    statusText = renderLabel(
      statusFormat === 'long' ? labels.footerRangeLong : labels.footerRange,
      {
        from,
        to,
        total,
      }
    );
  }

  const allPageSizes = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b);
  const withPageSizeSelect =
    withPageSize &&
    (singlePage
      ? pagination !== 'none' && (withoutRowTotal || total > Math.min(...allPageSizes))
      : resolvedPagination !== 'none');
  const footerProps = ctx.getStyles('footer', { className, classNames, style, styles });
  const statusProps = children == null ? ctx.getStyles('footerStatus', { classNames, styles }) : {};
  const paginationStyles =
    children == null && resolvedPagination !== 'none'
      ? ctx.getStyles('footerPagination', { classNames, styles })
      : {};
  const withPageLabel = children == null && resolvedPagination === 'arrows';
  const paginationOptions = useProps(
    withPageLabel ? 'Pagination' : [],
    null,
    paginationProps ?? {}
  );
  const paginationRoot = useProps(withPageLabel ? 'PaginationRoot' : [], null, paginationOptions);
  const announcePage =
    withPageLabel &&
    !gridHasLiveRegion &&
    !hasLiveRegion({ ...footerProps, ...others }) &&
    !hasLiveRegion(statusProps) &&
    !hasLiveRegion(paginationStyles) &&
    !hasLiveRegion({ ...paginationRoot.attributes?.root, ...paginationRoot });

  return (
    <Box
      {...footerProps}
      data-status-format={statusFormat}
      data-pagination={resolvedPagination}
      {...others}
    >
      {children ?? (
        <>
          <span {...statusProps}>
            {statusText}
            {statusFormat === 'long' && selectedCount > 0 && (
              <>
                {' · '}
                {renderLabel(labels.footerSelected, { count: selectedCount })}
              </>
            )}
          </span>
          {withPageSizeSelect && (
            <Select
              variant="default"
              size="grid-footer"
              {...ctx.getStyles('footerPageSize', { classNames, styles })}
              {...selectProps}
              comboboxProps={{
                size: selectProps?.size ?? store.controlSize,
                ...selectProps?.comboboxProps,
              }}
              value={String(pageSize)}
              onChange={(value, option) => {
                selectProps?.onChange?.(value, option);
                if (value) {
                  table.setPageSize(Number(value));
                }
              }}
              data={allPageSizes.map((size) => ({
                value: String(size),
                label: formatLabel(labels.pageSize, { count: size }),
              }))}
              aria-label={labels.pageSizeLabel}
              w={selectProps?.w ?? PAGE_SIZE_SELECT_WIDTH[store.controlSize]}
            />
          )}
          {resolvedPagination !== 'none' && (
            <div {...paginationStyles}>
              <span
                data-page-label
                role={announcePage ? 'status' : undefined}
                aria-atomic={announcePage || undefined}
              >
                {pageLabel}
              </span>
              <Pagination
                size="grid-footer"
                gap={4}
                withPages={resolvedPagination === 'pages'}
                {...paginationProps}
                getControlProps={(control) => ({
                  'data-nav': control,
                  ...(control === 'previous'
                    ? { 'aria-label': labels.paginationPrevious }
                    : control === 'next'
                      ? { 'aria-label': labels.paginationNext }
                      : {}),
                  ...paginationProps?.getControlProps?.(control),
                })}
                total={pageCount}
                value={page}
                onChange={(value) => {
                  paginationProps?.onChange?.(value);
                  table.setPageIndex(value - 1);
                }}
              />
            </div>
          )}
        </>
      )}
    </Box>
  );
});

DataGridFooter.classes = classes;
DataGridFooter.displayName = '@mantine/data-grid/DataGridFooter';
