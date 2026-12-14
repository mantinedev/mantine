import { useState } from 'react';
import { TextInput } from '@mantine/core';
import { DataGrid, DataGridColumnDef, useDataGrid } from '@mantine/data-grid';
import { useDebouncedValue } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import { useState } from 'react';
import { TextInput } from '@mantine/core';
import { DataGrid, DataGridColumnDef, useDataGrid } from '@mantine/data-grid';
import { useDebouncedValue } from '@mantine/hooks';
import { getFilterEmptyStateProps } from './filter-empty-state';

interface Product {
  name: string;
  category: string;
  stock: number;
}

const categories = ['Books', 'Clothing', 'Electronics', 'Tools'];
const columns: DataGridColumnDef<Product>[] = [
  { accessorKey: 'name', header: 'Product', enableSorting: true },
  { accessorKey: 'category', header: 'Category', enableSorting: true },
  { accessorKey: 'stock', header: 'In stock', enableSorting: true },
];

function Demo() {
  const [data] = useState(() =>
    Array.from({ length: 100_000 }, (_, i) => ({
      name: \`Product \${i + 1}\`,
      category: categories[i % categories.length],
      stock: (i * 37) % 1000,
    }))
  );
  const [search, setSearch] = useState('');
  const [globalFilter] = useDebouncedValue(search, 200);
  const store = useDataGrid({ data, columns, globalFilter });

  return (
    <DataGrid
      store={store}
      virtualize="rows"
      height={400}
      {...getFilterEmptyStateProps(store, 'No products match your search.')}
    >
      <DataGrid.Toolbar>
        <TextInput
          aria-label="Search products"
          placeholder="Search products"
          size="grid-toolbar"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
      </DataGrid.Toolbar>
      <DataGrid.Footer pagination="none" />
    </DataGrid>
  );
}
`;

interface Product {
  name: string;
  category: string;
  stock: number;
}

const categories = ['Books', 'Clothing', 'Electronics', 'Tools'];
const columns: DataGridColumnDef<Product>[] = [
  { accessorKey: 'name', header: 'Product', enableSorting: true },
  { accessorKey: 'category', header: 'Category', enableSorting: true },
  { accessorKey: 'stock', header: 'In stock', enableSorting: true },
];

function Demo() {
  const [data] = useState(() =>
    Array.from({ length: 100_000 }, (_, i) => ({
      name: `Product ${i + 1}`,
      category: categories[i % categories.length],
      stock: (i * 37) % 1000,
    }))
  );
  const [search, setSearch] = useState('');
  const [globalFilter] = useDebouncedValue(search, 200);
  const store = useDataGrid({ data, columns, globalFilter });

  return (
    <DataGrid
      store={store}
      virtualize="rows"
      height={400}
      {...getFilterEmptyStateProps(store, 'No products match your search.')}
    >
      <DataGrid.Toolbar>
        <TextInput
          aria-label="Search products"
          placeholder="Search products"
          size="grid-toolbar"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
      </DataGrid.Toolbar>
      <DataGrid.Footer pagination="none" />
    </DataGrid>
  );
}

export const largeDataSet: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ code, language: 'tsx', fileName: 'Demo.tsx' }, filterEmptyStateFile],
};
