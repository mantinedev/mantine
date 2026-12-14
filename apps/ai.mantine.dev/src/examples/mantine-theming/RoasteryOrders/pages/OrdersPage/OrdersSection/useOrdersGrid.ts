import { useMemo, useState } from 'react';
import type { RowSelectionState } from '@tanstack/react-table';
import { useDataGrid } from '@mantine/data-grid';
import type { Order } from '../../../data/types';
import { ORDER_COLUMNS } from './columns';
import { GRID_SIZE } from './grid-size';
import { ordersInTab, type OrdersTab } from './tabs';

const canExpand = () => true;

/** Below this width the grid shows cards; below the wide width it hides the weight column */
export const TABLE_MIN_WIDTH = 920;
const WIDE_WIDTH = 1040;

export function useOrdersGrid(orders: Order[], width: number) {
  const [tab, setTab] = useState<OrdersTab>('all');
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const data = useMemo(() => ordersInTab(orders, tab), [orders, tab]);

  const store = useDataGrid({
    data,
    columns: ORDER_COLUMNS,
    getRowId: (row) => row.id,
    size: GRID_SIZE,
    withGlobalFilter: true,
    columnVisibility: useMemo(() => ({ weight: width === 0 || width >= WIDE_WIDTH }), [width]),
    rowSelection,
    onRowSelectionChange: setRowSelection,
    withRowExpansion: true,
    getRowCanExpand: canExpand,
    pageSize: 10,
    tableOptions: { initialState: { sorting: [{ id: 'shipDate', desc: true }] } },
  });

  return { store, tab, setTab, rowSelection, setRowSelection };
}

export type OrdersGrid = ReturnType<typeof useOrdersGrid>;
