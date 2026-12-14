import * as pkg from './index';
import { DataGrid } from './index';

const RUNTIME_EXPORTS = [
  'DEFAULT_LABELS',
  'DataGrid',
  'DataGridColumnMenu',
  'DataGridClearFilters',
  'DataGridClearSelection',
  'DataGridColumnVisibilityToggle',
  'DataGridExportButton',
  'DataGridFilterChip',
  'DataGridFooter',
  'DataGridGlobalFilter',
  'DataGridNumberFilter',
  'DataGridRowCount',
  'DataGridSelectFilter',
  'DataGridSelectionBar',
  'DataGridTextFilter',
  'DataGridToggleFilter',
  'DataGridToolbar',
  'UTILITY_COLUMN_IDS',
  'autosizeColumns',
  'booleanOperators',
  'copyToClipboard',
  'createDataGridColumnHelper',
  'createOperatorFilterFn',
  'dataGridFeatures',
  'editingFeature',
  'exportToCsv',
  'exportToExcel',
  'exportToPrint',
  'flexRender',
  'formatCsv',
  'fuzzyFilter',
  'fuzzySort',
  'getColumnLabel',
  'numberFilterFn',
  'numberOperators',
  'selectFilterFn',
  'stringOperators',
  'textFilterFn',
  'useDataGrid',
  'useDataGridColumnFilter',
  'useDataGridContext',
  'useDataGridState',
];

const STATICS = [
  'Footer',
  'Toolbar',
  'GlobalFilter',
  'ColumnVisibilityToggle',
  'ExportButton',
  'RowCount',
  'SelectionBar',
  'ColumnMenu',
  'FilterChip',
  'TextFilter',
  'NumberFilter',
  'SelectFilter',
  'ToggleFilter',
  'ClearFilters',
  'ClearSelection',
];

describe('@mantine/data-grid/index', () => {
  it('exports exactly the documented runtime surface', () => {
    expect(Object.keys(pkg).sort()).toEqual([...RUNTIME_EXPORTS].sort());
  });

  it('exposes the compound components as DataGrid statics', () => {
    STATICS.forEach((name) => {
      expect((DataGrid as any)[name]).toBeDefined();
    });
  });

  it('keeps the utility column ids stable', () => {
    expect(pkg.UTILITY_COLUMN_IDS).toEqual({
      reorder: '__reorder__',
      select: '__select__',
      expand: '__expand__',
      rowNumber: '__rowNumber__',
    });
  });

  it('ships the final labels shape', () => {
    expect(Object.keys(pkg.DEFAULT_LABELS)).toHaveLength(63);
    expect(pkg.DEFAULT_LABELS.exportCopied).toBe('Copied');
    expect(pkg.DEFAULT_LABELS.selectGroup).toBe('Select group');
  });
});
