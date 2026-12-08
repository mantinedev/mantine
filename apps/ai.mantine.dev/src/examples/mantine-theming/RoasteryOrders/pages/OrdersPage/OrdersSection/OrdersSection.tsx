import { Tabs } from '@mantine/core';
import { DataGrid } from '@mantine/data-grid';
import type { Order } from '../../../data/types';
import { useOrderUi } from '../../../state/OrderUiContext';
import { OrderItemsPanel } from './OrderItemsPanel/OrderItemsPanel';
import { OrderListItem } from './OrderListItem/OrderListItem';
import { OrdersToolbar } from './OrdersToolbar/OrdersToolbar';
import { SelectionActions } from './SelectionActions';
import { ordersInTab, TABS, type OrdersTab } from './tabs';
import { TABLE_MIN_WIDTH, type OrdersGrid } from './useOrdersGrid';
import classes from './OrdersSection.module.css';

interface OrdersSectionProps {
  orders: Order[];
  grid: OrdersGrid;
  width: number;
  measureRef: React.Ref<HTMLElement>;
}

export function OrdersSection({ orders, grid, width, measureRef }: OrdersSectionProps) {
  const { openOrder } = useOrderUi();
  const asCards = width > 0 && width < TABLE_MIN_WIDTH;
  const { store, tab, setTab } = grid;

  return (
    <section className={classes.section} aria-label="Orders" ref={measureRef}>
      <Tabs value={tab} onChange={(value) => value && setTab(value as OrdersTab)} variant="pills">
        <Tabs.List className={classes.tabs}>
          {TABS.map((item) => (
            <Tabs.Tab
              key={item.value}
              value={item.value}
              rightSection={
                <span className={classes.count}>{ordersInTab(orders, item.value).length}</span>
              }
            >
              {item.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>

      <DataGrid
        store={store}
        highlightOnHover
        onRowClick={(row) => openOrder(row.original)}
        renderExpandedRow={({ row }) => <OrderItemsPanel order={row.original} />}
        listView={asCards ? 'cards' : false}
        renderListItem={({ row }) => (
          <OrderListItem
            order={row.original}
            selected={row.getIsSelected()}
            onToggleSelected={() => row.toggleSelected()}
          />
        )}
        emptyState={({ isFiltered }) =>
          isFiltered ? 'No orders match the search and filters' : 'No orders here'
        }
        classNames={{ root: classes.grid }}
      >
        <DataGrid.Toolbar>
          <OrdersToolbar store={store} />
        </DataGrid.Toolbar>
        <DataGrid.Footer pageSizeOptions={[10, 25, 50]} />
      </DataGrid>

      <SelectionActions orders={orders} grid={grid} />
    </section>
  );
}
