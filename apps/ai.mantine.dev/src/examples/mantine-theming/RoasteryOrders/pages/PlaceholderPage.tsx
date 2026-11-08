import { IconTools } from '@tabler/icons-react';
import { Button, EmptyState } from '@mantine/core';
import type { PageId } from '../components/AppLayout/AppLayout';

const TITLES: Record<PageId, string> = {
  orders: 'Orders',
  'roast-schedule': 'Roast schedule',
  cafes: 'Cafés',
  'green-coffee': 'Green coffee',
  settings: 'Settings',
};

export function PlaceholderPage({ page, onBack }: { page: PageId; onBack: () => void }) {
  return (
    <EmptyState
      mt="xl"
      icon={<IconTools size={24} />}
      title={`${TITLES[page]} is not built yet`}
      description="This part of the back office is coming soon. Wholesale orders are ready to use."
    >
      <Button variant="default" onClick={onBack}>
        Back to orders
      </Button>
    </EmptyState>
  );
}
