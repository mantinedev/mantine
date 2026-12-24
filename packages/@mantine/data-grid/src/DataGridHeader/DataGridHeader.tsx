import { getOrderedVisibleColumns } from '../column-cell-props';
import { useDataGridContext } from '../DataGrid.context';
import { getLeafHeaders } from '../get-leaf-headers';
import type { DataGridStore } from '../hooks';
import { getHeaderCellAttributes, HeaderCellContent } from './header-cell';
import { useHeaderGroups } from './use-header-groups';

function getFillColumnId(table: DataGridStore['table']) {
  const columns = getOrderedVisibleColumns(table);
  for (let index = columns.length - 1; index >= 0; index -= 1) {
    if (!columns[index].columnDef.meta?.utility) {
      return columns[index].id;
    }
  }
  return null;
}

export function DataGridHeader() {
  const ctx = useDataGridContext();
  const { headerGroups, groupEnds } = useHeaderGroups();
  const withFixedWidths = ctx.withColumnResizing || ctx.tableLayout === 'fixed';
  const withLeafColumnWidths = headerGroups.length > 1 && withFixedWidths;
  const withFillBuffer =
    ctx.withLastColumnResizeBuffer && ctx.table.getVisibleLeafColumns().length > 0;
  const fillColumnId =
    ctx.tableLayout === 'fixed' && !withFillBuffer ? getFillColumnId(ctx.table) : null;
  const isFillHeader = (header: (typeof headerGroups)[number]['headers'][number]) =>
    fillColumnId !== null && getLeafHeaders(header).some((leaf) => leaf.column.id === fillColumnId);

  return (
    <>
      {(withLeafColumnWidths || withFillBuffer) && (
        <colgroup>
          {headerGroups[headerGroups.length - 1].headers.map((header) => (
            <col
              key={header.id}
              style={{ width: header.column.id === fillColumnId ? undefined : header.getSize() }}
            />
          ))}
          {withFillBuffer && <col />}
        </colgroup>
      )}
      <thead ref={ctx.theadRef} {...ctx.getStyles('thead')}>
        {headerGroups.map((headerGroup) => (
          <tr key={headerGroup.id} {...ctx.getStyles('tr')}>
            {headerGroup.headers.map((header, index) => {
              const { style: pinnedStyle, ...attributes } = getHeaderCellAttributes(header, ctx);
              const utility = header.column.columnDef.meta?.utility;

              return (
                <th
                  key={header.id}
                  ref={ctx.headerInteractions.registerHeaderCell(header)}
                  colSpan={header.colSpan}
                  data-header-group-end={groupEnds.has(header) || undefined}
                  {...attributes}
                  {...ctx.getStyles('th', {
                    style: {
                      ...pinnedStyle,
                      width:
                        (withFixedWidths || utility) && !isFillHeader(header)
                          ? header.getSize()
                          : undefined,
                    },
                  })}
                  {...ctx.headerInteractions.getReorderHandlers(header)}
                >
                  <HeaderCellContent
                    header={header}
                    isLast={index === headerGroup.headers.length - 1}
                  />
                </th>
              );
            })}
          </tr>
        ))}
      </thead>
    </>
  );
}
