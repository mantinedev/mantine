import { Text } from '@mantine/core';
import type { DataGridStore } from '@mantine/data-grid';

export function getFilterEmptyStateProps(
  store: DataGridStore,
  message = 'No employees match these filters.'
) {
  if (store.table.getRowModel().rows.length > 0) {
    return {};
  }

  return {
    tableLayout: 'auto',
    styles: { thead: { display: 'none' }, virtualGridHeader: { display: 'none' } },
    emptyState: (
      <Text inherit ta="center" py="xl" role="status">
        {message}
      </Text>
    ),
  } as const;
}

export const filterEmptyStateFile = {
  fileName: 'filter-empty-state.tsx',
  language: 'tsx' as const,
  code: `
import { Text } from '@mantine/core';
import type { DataGridStore } from '@mantine/data-grid';

export function getFilterEmptyStateProps(
  store: DataGridStore,
  message = 'No employees match these filters.'
) {
  if (store.table.getRowModel().rows.length > 0) {
    return {};
  }

  return {
    tableLayout: 'auto',
    styles: { thead: { display: 'none' }, virtualGridHeader: { display: 'none' } },
    emptyState: (
      <Text inherit ta="center" py="xl" role="status">
        {message}
      </Text>
    ),
  } as const;
}
`,
};
