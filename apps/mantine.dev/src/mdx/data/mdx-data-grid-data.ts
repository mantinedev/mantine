import { Frontmatter } from '@/types';

const dataGridApi = {
  props: ['DataGrid'],
  styles: ['DataGrid'],
  source: '@mantine/data-grid/src/DataGrid.tsx',
};

export const MDX_DATA_GRID_DATA: Record<string, Frontmatter> = {
  DataGrid: {
    ...dataGridApi,
    title: 'Getting started',
    description: 'Install @mantine/data-grid and explore its features',
    package: '@mantine/data-grid',
    license: 'MIT',
    slug: '/data-grid/getting-started',
    docs: 'data-grid/getting-started.mdx',
    searchTags: 'data grid, DataGrid',
  },

  DataGridSorting: {
    ...dataGridApi,
    title: 'Sorting',
    package: '@mantine/data-grid',
    slug: '/data-grid/sorting',
    description: 'DataGrid sorting features',
    docs: 'data-grid/sorting.mdx',
  },

  DataGridFiltering: {
    ...dataGridApi,
    title: 'Filtering',
    package: '@mantine/data-grid',
    slug: '/data-grid/filtering',
    description: 'DataGrid column and global filtering',
    docs: 'data-grid/filtering.mdx',
  },

  DataGridPagination: {
    ...dataGridApi,
    title: 'Pagination',
    package: '@mantine/data-grid',
    slug: '/data-grid/pagination',
    description: 'DataGrid pagination features',
    docs: 'data-grid/pagination.mdx',
  },

  DataGridColumnFeatures: {
    ...dataGridApi,
    title: 'Column features',
    package: '@mantine/data-grid',
    slug: '/data-grid/column-features',
    description: 'DataGrid column reorder and header groups',
    docs: 'data-grid/column-features.mdx',
  },

  DataGridColumnSizing: {
    ...dataGridApi,
    title: 'Column sizing',
    package: '@mantine/data-grid',
    slug: '/data-grid/column-sizing',
    description: 'DataGrid column resize, min/max sizes',
    docs: 'data-grid/column-sizing.mdx',
  },

  DataGridColumnVisibility: {
    ...dataGridApi,
    title: 'Column visibility',
    package: '@mantine/data-grid',
    slug: '/data-grid/column-visibility',
    description: 'DataGrid show and hide columns',
    docs: 'data-grid/column-visibility.mdx',
  },

  DataGridPinning: {
    ...dataGridApi,
    title: 'Pinning',
    package: '@mantine/data-grid',
    slug: '/data-grid/pinning',
    description: 'DataGrid column and row pinning',
    docs: 'data-grid/pinning.mdx',
  },

  DataGridRowSelection: {
    ...dataGridApi,
    title: 'Row selection',
    package: '@mantine/data-grid',
    slug: '/data-grid/row-selection',
    description: 'Select rows with checkboxes or row clicks and apply bulk actions',
    docs: 'data-grid/row-selection.mdx',
  },

  DataGridRowFeatures: {
    ...dataGridApi,
    title: 'Row features',
    package: '@mantine/data-grid',
    slug: '/data-grid/row-features',
    description: 'DataGrid row expansion, row numbers, cell selection, list view and row reorder',
    docs: 'data-grid/row-features.mdx',
  },

  DataGridVirtualization: {
    ...dataGridApi,
    title: 'Virtualization',
    package: '@mantine/data-grid',
    slug: '/data-grid/virtualization',
    description: 'DataGrid row virtualization for large datasets',
    docs: 'data-grid/virtualization.mdx',
  },

  DataGridPerformance: {
    ...dataGridApi,
    title: 'Performance',
    package: '@mantine/data-grid',
    slug: '/data-grid/performance',
    description: 'DataGrid rendering model, stable options, large data sets',
    search: 'performance, slow, re-render, memoization, large dataset, 100k rows, debounce',
    docs: 'data-grid/performance.mdx',
  },

  DataGridStates: {
    ...dataGridApi,
    title: 'States',
    package: '@mantine/data-grid',
    slug: '/data-grid/states',
    description: 'DataGrid empty state and loading variants',
    search: 'empty state, loading, skeleton, overlay, progress bar, no data',
    docs: 'data-grid/states.mdx',
  },

  DataGridEditing: {
    ...dataGridApi,
    title: 'Editing',
    package: '@mantine/data-grid',
    slug: '/data-grid/editing',
    description: 'DataGrid inline cell and row editing',
    docs: 'data-grid/editing.mdx',
  },

  DataGridGrouping: {
    ...dataGridApi,
    title: 'Grouping',
    package: '@mantine/data-grid',
    slug: '/data-grid/grouping',
    description: 'DataGrid grouping and aggregation',
    docs: 'data-grid/grouping.mdx',
  },

  DataGridServerSide: {
    ...dataGridApi,
    title: 'Server-side',
    package: '@mantine/data-grid',
    slug: '/data-grid/server-side',
    description: 'DataGrid server-side sorting, filtering, pagination',
    docs: 'data-grid/server-side.mdx',
  },

  DataGridCustomization: {
    ...dataGridApi,
    title: 'Customization',
    package: '@mantine/data-grid',
    slug: '/data-grid/customization',
    description: 'DataGrid Styles API, CSS variables, compound components',
    docs: 'data-grid/customization.mdx',
  },

  DataGridTreeData: {
    ...dataGridApi,
    title: 'Tree data',
    package: '@mantine/data-grid',
    slug: '/data-grid/tree-data',
    description: 'DataGrid hierarchical tree data with sub-rows',
    search: 'tree data, sub-rows, hierarchical, nested, getSubRows, expand, collapse',
    docs: 'data-grid/tree-data.mdx',
  },

  DataGridAccessibility: {
    ...dataGridApi,
    title: 'Accessibility',
    package: '@mantine/data-grid',
    slug: '/data-grid/accessibility',
    description: 'DataGrid keyboard navigation, ARIA attributes, and screen reader support',
    docs: 'data-grid/accessibility.mdx',
  },

  DataGridTanStackCompat: {
    ...dataGridApi,
    title: 'TanStack compatibility',
    package: '@mantine/data-grid',
    slug: '/data-grid/tanstack-compat',
    description: 'DataGrid TanStack Table v8 feature support matrix',
    docs: 'data-grid/tanstack-compat.mdx',
  },
};
