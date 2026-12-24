import { useMemo } from 'react';
import { IconPlus, IconReceipt, IconSearch } from '@tabler/icons-react';
import { Spotlight, type SpotlightActionGroupData } from '@mantine/spotlight';
import { STATUS_META } from '../../data/catalog';
import { formatDate } from '../../lib/dates';
import { cafeName } from '../../lib/orders';
import { useOrderUi } from '../../state/OrderUiContext';
import { useRoastery } from '../../state/RoasteryContext';
import type { PageId } from '../AppLayout/AppLayout';

const PAGES: { id: PageId; label: string }[] = [
  { id: 'orders', label: 'Orders' },
  { id: 'roast-schedule', label: 'Roast schedule' },
  { id: 'cafes', label: 'Cafés' },
  { id: 'green-coffee', label: 'Green coffee' },
  { id: 'settings', label: 'Settings' },
];

export function AppSearch({ onPageChange }: { onPageChange: (page: PageId) => void }) {
  const { data } = useRoastery();
  const { openOrder, openNewOrder } = useOrderUi();

  const actions = useMemo<SpotlightActionGroupData[]>(
    () => [
      {
        group: 'Actions',
        actions: [
          {
            id: 'new-order',
            label: 'New order',
            leftSection: <IconPlus size={18} />,
            onClick: () => openNewOrder(),
          },
          ...PAGES.map((page) => ({
            id: `page-${page.id}`,
            label: `Go to ${page.label}`,
            onClick: () => onPageChange(page.id),
          })),
        ],
      },
      {
        group: 'Orders',
        actions: [...data.orders]
          .sort((a, b) => b.shipDate.localeCompare(a.shipDate))
          .map((order) => ({
            id: order.id,
            label: `${order.number} · ${cafeName(order.cafeId)}`,
            description: `${STATUS_META[order.status].label} · ships ${formatDate(order.shipDate)}`,
            leftSection: <IconReceipt size={18} />,
            onClick: () => {
              onPageChange('orders');
              openOrder(order);
            },
          })),
      },
    ],
    [data.orders, onPageChange, openNewOrder, openOrder]
  );

  return (
    <Spotlight
      actions={actions}
      shortcut={['mod + K', '/']}
      limit={8}
      highlightQuery
      nothingFound="No orders or pages match"
      searchProps={{
        leftSection: <IconSearch size={18} />,
        placeholder: 'Search by order number or café',
      }}
    />
  );
}
