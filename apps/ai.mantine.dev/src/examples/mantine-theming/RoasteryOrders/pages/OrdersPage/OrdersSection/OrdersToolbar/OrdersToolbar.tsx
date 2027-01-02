import { IconBuildingStore, IconCalendar } from '@tabler/icons-react';
import { Button, MultiSelect, useMatches } from '@mantine/core';
import { DataGrid, type DataGridStore } from '@mantine/data-grid';
import { DatePickerInput } from '@mantine/dates';
import { CAFES } from '../../../../data/catalog';
import type { Order } from '../../../../data/types';
import type { ShipDateRange } from '../columns';
import { CONTROL_SIZE } from '../grid-size';
import classes from './OrdersToolbar.module.css';

const CAFE_OPTIONS = [...CAFES]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((cafe) => ({ value: cafe.name, label: cafe.name }));

const EMPTY_RANGE: ShipDateRange = [null, null];

export function OrdersToolbar({ store }: { store: DataGridStore<Order> }) {
  const months = useMatches({ base: 1, sm: 2 });
  const cafes = (store.getColumnFilterValue('cafe') as string[] | undefined) ?? [];
  const range =
    (store.getColumnFilterValue('shipDate') as ShipDateRange | undefined) ?? EMPTY_RANGE;
  const hasFilters = store.getColumnFilters().length > 0 || store.getGlobalFilter();

  const clearFilters = () => {
    store.resetColumnFilters();
    store.setGlobalFilter('');
  };

  return (
    <div className={classes.toolbar}>
      <DataGrid.GlobalFilter
        className={classes.search}
        placeholder="Search café or order number"
        textInputProps={{ 'aria-label': 'Search by café or order number' }}
      />
      <MultiSelect
        className={classes.cafes}
        size={CONTROL_SIZE}
        aria-label="Filter by café"
        placeholder={cafes.length ? undefined : 'All cafés'}
        leftSection={<IconBuildingStore size={16} />}
        data={CAFE_OPTIONS}
        value={cafes}
        onChange={(value) => store.setColumnFilter('cafe', value.length ? value : undefined)}
        searchable
        clearable
        wrapPills={false}
        maxDisplayedValues={1}
        nothingFoundMessage="No matching cafés"
      />
      <DatePickerInput
        className={classes.dates}
        size={CONTROL_SIZE}
        type="range"
        allowSingleDateInRange
        aria-label="Filter by ship date"
        placeholder="Any ship date"
        leftSection={<IconCalendar size={16} />}
        valueFormat="D MMM"
        numberOfColumns={months}
        clearable
        value={range}
        onChange={(value) =>
          store.setColumnFilter(
            'shipDate',
            value[0] || value[1] ? (value as ShipDateRange) : undefined
          )
        }
      />
      {hasFilters && (
        <Button
          variant="default"
          size={CONTROL_SIZE}
          onClick={clearFilters}
          className={classes.clear}
        >
          Clear filters
        </Button>
      )}
      <DataGrid.RowCount className={classes.count} />
    </div>
  );
}
