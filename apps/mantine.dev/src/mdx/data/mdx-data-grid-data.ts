import { Frontmatter } from '@/types';

export const MDX_DATA_GRID_DATA: Record<string, Frontmatter> = {
  GettingStartedDataGrid: {
    title: 'Getting started',
    description: 'Install @mantine/data-grid and render your first grid',
    package: '@mantine/data-grid',
    license: 'MIT',
    slug: '/data-grid/getting-started',
    docs: 'data-grid/getting-started.mdx',
    hideInSearch: true,
  },

  DataGrid: {
    title: 'DataGrid',
    package: '@mantine/data-grid',
    slug: '/data-grid/data-grid',
    description: 'Fully-featured data grid with sorting, filtering, pagination, and more',
    props: ['DataGrid'],
    styles: ['DataGrid'],
    source: '@mantine/data-grid/src/DataGrid.tsx',
    docs: 'data-grid/data-grid.mdx',
  },

  DataGridSorting: {
    title: 'Sorting',
    package: '@mantine/data-grid',
    slug: '/data-grid/sorting',
    description: 'DataGrid sorting features',
    docs: 'data-grid/sorting.mdx',
  },

  DataGridFiltering: {
    title: 'Filtering',
    package: '@mantine/data-grid',
    slug: '/data-grid/filtering',
    description: 'DataGrid column and global filtering',
    docs: 'data-grid/filtering.mdx',
  },

  DataGridPagination: {
    title: 'Pagination',
    package: '@mantine/data-grid',
    slug: '/data-grid/pagination',
    description: 'DataGrid pagination features',
    docs: 'data-grid/pagination.mdx',
  },

  DataGridColumnFeatures: {
    title: 'Column features',
    package: '@mantine/data-grid',
    slug: '/data-grid/column-features',
    description: 'DataGrid column reorder and header groups',
    docs: 'data-grid/column-features.mdx',
  },

  DataGridColumnSizing: {
    title: 'Column sizing',
    package: '@mantine/data-grid',
    slug: '/data-grid/column-sizing',
    description: 'DataGrid column resize, min/max sizes',
    docs: 'data-grid/column-sizing.mdx',
  },

  DataGridColumnVisibility: {
    title: 'Column visibility',
    package: '@mantine/data-grid',
    slug: '/data-grid/column-visibility',
    description: 'DataGrid show and hide columns',
    docs: 'data-grid/column-visibility.mdx',
  },

  DataGridPinning: {
    title: 'Pinning',
    package: '@mantine/data-grid',
    slug: '/data-grid/pinning',
    description: 'DataGrid column and row pinning',
    docs: 'data-grid/pinning.mdx',
  },

  DataGridRowFeatures: {
    title: 'Row features',
    package: '@mantine/data-grid',
    slug: '/data-grid/row-features',
    description: 'DataGrid row selection, expansion, tree data',
    docs: 'data-grid/row-features.mdx',
  },

  DataGridVirtualization: {
    title: 'Virtualization',
    package: '@mantine/data-grid',
    slug: '/data-grid/virtualization',
    description: 'DataGrid row virtualization for large datasets',
    docs: 'data-grid/virtualization.mdx',
  },

  DataGridPerformance: {
    title: 'Performance',
    package: '@mantine/data-grid',
    slug: '/data-grid/performance',
    description: 'DataGrid rendering model, stable options, large data sets',
    search: 'performance, slow, re-render, memoization, large dataset, 100k rows, debounce',
    docs: 'data-grid/performance.mdx',
  },

  DataGridStates: {
    title: 'States',
    package: '@mantine/data-grid',
    slug: '/data-grid/states',
    description: 'DataGrid empty state and loading variants',
    search: 'empty state, loading, skeleton, overlay, progress bar, no data',
    docs: 'data-grid/states.mdx',
  },

  DataGridEditing: {
    title: 'Editing',
    package: '@mantine/data-grid',
    slug: '/data-grid/editing',
    description: 'DataGrid inline cell and row editing',
    docs: 'data-grid/editing.mdx',
  },

  DataGridGrouping: {
    title: 'Grouping',
    package: '@mantine/data-grid',
    slug: '/data-grid/grouping',
    description: 'DataGrid grouping and aggregation',
    docs: 'data-grid/grouping.mdx',
  },

  DataGridServerSide: {
    title: 'Server-side',
    package: '@mantine/data-grid',
    slug: '/data-grid/server-side',
    description: 'DataGrid server-side sorting, filtering, pagination',
    docs: 'data-grid/server-side.mdx',
  },

  DataGridCustomization: {
    title: 'Customization',
    package: '@mantine/data-grid',
    slug: '/data-grid/customization',
    description: 'DataGrid Styles API, CSS variables, compound components',
    docs: 'data-grid/customization.mdx',
  },

  DataGridTreeData: {
    title: 'Tree data',
    package: '@mantine/data-grid',
    slug: '/data-grid/tree-data',
    description: 'DataGrid hierarchical tree data with sub-rows',
    search: 'tree data, sub-rows, hierarchical, nested, getSubRows, expand, collapse',
    docs: 'data-grid/tree-data.mdx',
  },

  DataGridAccessibility: {
    title: 'Accessibility',
    package: '@mantine/data-grid',
    slug: '/data-grid/accessibility',
    description: 'DataGrid keyboard navigation, ARIA attributes, and screen reader support',
    docs: 'data-grid/accessibility.mdx',
  },

  DataGridTanStackCompat: {
    title: 'TanStack compatibility',
    package: '@mantine/data-grid',
    slug: '/data-grid/tanstack-compat',
    description: 'DataGrid TanStack Table v8 feature support matrix',
    docs: 'data-grid/tanstack-compat.mdx',
  },
};
