import dayjs from 'dayjs';
import { useElementSize } from '@mantine/hooks';
import { ROASTERIES } from '../../data/catalog';
import { downloadCsv, ordersToCsv } from '../../lib/csv';
import { useOrderUi } from '../../state/OrderUiContext';
import { useRoastery } from '../../state/RoasteryContext';
import { OrdersSection } from './OrdersSection/OrdersSection';
import { useOrdersGrid } from './OrdersSection/useOrdersGrid';
import { PageHeader } from './PageHeader/PageHeader';
import { RoastPlan } from './RoastPlan/RoastPlan';
import { StatCards } from './StatCards/StatCards';
import classes from './OrdersPage.module.css';

export function OrdersPage() {
  const { roastery, data } = useRoastery();
  const { openNewOrder } = useOrderUi();
  const { ref: sectionRef, width } = useElementSize<HTMLElement>();
  const grid = useOrdersGrid(data.orders, width);
  const roasteryName = ROASTERIES.find((item) => item.value === roastery)?.label ?? '';

  // Exports the orders of the current tab with its search, filters and sorting, all pages
  const exportCsv = () =>
    downloadCsv(
      `grindstone-${roastery}-orders-${dayjs().format('YYYY-MM-DD')}`,
      ordersToCsv(grid.store.table.getPrePaginatedRowModel().rows.map((row) => row.original))
    );

  return (
    <div className={classes.page}>
      <div className={classes.top}>
        <PageHeader roasteryName={roasteryName} onExport={exportCsv} onNewOrder={openNewOrder} />
        <StatCards orders={data.orders} />
      </div>
      <div className={classes.body}>
        <OrdersSection orders={data.orders} grid={grid} width={width} measureRef={sectionRef} />
        <RoastPlan batches={data.roastPlan} roastedThisWeek={data.roastedThisWeek} />
      </div>
    </div>
  );
}
