import { useId } from 'react';
import { Button, MultiSelect, SegmentedControl, Select } from '@mantine/core';
import { DataGrid, DataGridStore } from '@mantine/data-grid';
import { CONDITIONS, Find, GroupingMode, MATERIALS } from '../types';
import { capitalize } from '../utils';
import classes from './RegisterToolbar.module.css';

const MATERIAL_OPTIONS = MATERIALS.map((value) => ({ value, label: capitalize(value) }));
const CONDITION_OPTIONS = CONDITIONS.map((value) => ({ value, label: capitalize(value) }));
const GROUPING_OPTIONS = [
  { value: 'location', label: 'Trench and layer' },
  { value: 'material', label: 'Material' },
  { value: 'none', label: 'None' },
];

interface RegisterToolbarProps {
  store: DataGridStore<Find>;
  /** Undefined when a column menu left a grouping that none of the options describes */
  grouping: GroupingMode | undefined;
  onGroupingChange: (grouping: GroupingMode) => void;
}

// Rendered inside DataGrid.Toolbar: the grid finds its toolbar among its direct children
export function RegisterToolbar({ store, grouping, onGroupingChange }: RegisterToolbarProps) {
  const groupById = useId();
  const size = store.getControlSize();
  const materials = (store.getColumnFilterValue('material') as string[] | undefined) ?? [];
  const condition = (store.getColumnFilterValue('condition') as string | undefined) ?? null;

  return (
    <>
      <div className={classes.filters}>
        <DataGrid.GlobalFilter
          placeholder="Search by find number or description"
          className={classes.search}
        />
        <MultiSelect
          size={size}
          aria-label="Material"
          placeholder={materials.length ? undefined : 'Any material'}
          data={MATERIAL_OPTIONS}
          value={materials}
          onChange={(value) => store.setColumnFilter('material', value.length ? value : undefined)}
          clearable
          className={classes.filter}
        />
        <Select
          size={size}
          aria-label="Condition"
          placeholder="Any condition"
          data={CONDITION_OPTIONS}
          value={condition}
          onChange={(value) => store.setColumnFilter('condition', value)}
          clearable
          className={classes.filter}
        />
      </div>
      <div className={classes.view}>
        <span className={classes.groupLabel} id={groupById}>
          Group by
        </span>
        <SegmentedControl
          size={size}
          aria-labelledby={groupById}
          data={GROUPING_OPTIONS}
          value={grouping ?? ''}
          onChange={(value) => onGroupingChange(value as GroupingMode)}
        />
        {store.getGrouping().length > 0 && (
          <Button size={size} variant="default" onClick={() => store.table.toggleAllRowsExpanded()}>
            {store.table.getIsAllRowsExpanded() ? 'Collapse all' : 'Expand all'}
          </Button>
        )}
        <DataGrid.ColumnVisibilityToggle />
      </div>
    </>
  );
}
