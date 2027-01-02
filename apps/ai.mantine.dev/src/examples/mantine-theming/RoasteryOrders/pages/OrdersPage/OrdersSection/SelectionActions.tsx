import { useState } from 'react';
import { IconPackage, IconPrinter } from '@tabler/icons-react';
import { ActionBar, Button, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import type { Order } from '../../../data/types';
import { useOrderUi } from '../../../state/OrderUiContext';
import { useRoasteryActions } from '../../../state/RoasteryContext';
import type { OrdersGrid } from './useOrdersGrid';

const CAN_PACK: Order['status'][] = ['new', 'roasting'];

export function SelectionActions({ orders, grid }: { orders: Order[]; grid: OrdersGrid }) {
  const { setStatus } = useRoasteryActions();
  const { printLabels } = useOrderUi();
  const { rowSelection, setRowSelection, store } = grid;
  const isPhone = useMediaQuery('(max-width: 36em)');

  const selected = orders.filter((order) => rowSelection[order.id]);
  const visibleIds = new Set(store.table.getFilteredRowModel().rows.map((row) => row.id));
  const hidden = selected.filter((order) => !visibleIds.has(order.id)).length;
  const packable = selected.filter((order) => CAN_PACK.includes(order.status));
  const summary = `${selected.length} selected${hidden > 0 ? `, ${hidden} hidden by filters` : ''}`;
  // The bar keeps showing the last selection while it animates out
  const [shownSummary, setShownSummary] = useState(summary);
  if (selected.length > 0 && summary !== shownSummary) {
    setShownSummary(summary);
  }

  const markPacked = () => {
    setStatus(
      packable.map((order) => order.id),
      'packed'
    );
    const skipped = selected.length - packable.length;
    notifications.show({
      title: `${packable.length} ${packable.length === 1 ? 'order' : 'orders'} marked as packed`,
      message:
        skipped > 0 ? `${skipped} skipped: already packed, shipped or cancelled` : 'Ready to ship',
    });
    setRowSelection({});
  };

  const print = () => {
    printLabels(selected);
    setRowSelection({});
  };

  return (
    <ActionBar
      opened={selected.length > 0}
      onClose={() => setRowSelection({})}
      shadow="md"
      aria-label="Actions for selected orders"
      announcement={shownSummary}
      closeOnEscape
    >
      <Text size="sm" truncate>
        {shownSummary}
      </Text>
      <ActionBar.Divider />
      <Button
        variant="default"
        size="compact-sm"
        leftSection={isPhone ? undefined : <IconPackage size={16} />}
        disabled={packable.length === 0}
        onClick={markPacked}
      >
        Mark as packed
      </Button>
      <Button
        variant="default"
        size="compact-sm"
        leftSection={isPhone ? undefined : <IconPrinter size={16} />}
        onClick={print}
      >
        Print labels
      </Button>
      <ActionBar.CloseButton aria-label="Clear selection" />
    </ActionBar>
  );
}
