import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { IconSearch } from '@tabler/icons-react';
import { Button, Group, Pill, Select, Text, TextInput } from '@mantine/core';
import { DatePickerInput, DatesRangeValue } from '@mantine/dates';
import { useDebouncedCallback } from '@mantine/hooks';
import { ORDER_STATUSES, OrderStatus, STATUS_LABELS } from '../orders-api';
import { OrdersView } from '../url-state';
import classes from './OrdersFilters.module.css';

type FiltersPatch = Partial<Pick<OrdersView, 'search' | 'status' | 'createdFrom' | 'createdTo'>>;

interface OrdersFiltersProps {
  view: OrdersView;
  /** `null` until the first response arrives */
  statusCounts: Record<OrderStatus, number> | null;
  onChange: (patch: FiltersPatch, options?: { replace?: boolean }) => void;
}

const countFormat = new Intl.NumberFormat('en-US');

function formatDay(value: string) {
  return dayjs(value).format('MMM D, YYYY');
}

export function OrdersFilters({ view, statusCounts, onChange }: OrdersFiltersProps) {
  // The inputs answer immediately; the URL (and the request) follow
  const [search, setSearch] = useState(view.search);
  const [range, setRange] = useState<DatesRangeValue<string>>([view.createdFrom, view.createdTo]);

  useEffect(() => setSearch(view.search), [view.search]);
  useEffect(() => setRange([view.createdFrom, view.createdTo]), [view.createdFrom, view.createdTo]);

  const commitSearch = useDebouncedCallback((value: string) => {
    onChange({ search: value.trim() }, { replace: true });
  }, 300);

  const handleRangeChange = (value: DatesRangeValue<string>) => {
    setRange(value);
    const [from, to] = value;
    // A range is applied once both ends are picked, or when it is cleared
    if ((from && to) || (!from && !to)) {
      onChange({ createdFrom: from, createdTo: to });
    }
  };

  const statusOptions = ORDER_STATUSES.map((status) => ({
    value: status,
    label: STATUS_LABELS[status],
  }));

  const chips: { key: string; label: string; patch: FiltersPatch }[] = [];
  if (view.search) {
    chips.push({ key: 'search', label: `Search: ${view.search}`, patch: { search: '' } });
  }
  if (view.status) {
    chips.push({
      key: 'status',
      label: `Status: ${STATUS_LABELS[view.status]}`,
      patch: { status: null },
    });
  }
  if (view.createdFrom && view.createdTo) {
    chips.push({
      key: 'created',
      label: `Created: ${formatDay(view.createdFrom)} – ${formatDay(view.createdTo)}`,
      patch: { createdFrom: null, createdTo: null },
    });
  }

  const removeFilter = (patch: FiltersPatch) => {
    commitSearch.cancel();
    onChange(patch);
  };

  return (
    <div className={classes.root}>
      <div className={classes.controls}>
        <TextInput
          label="Search"
          placeholder="Order number, customer name or email"
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(event) => {
            setSearch(event.currentTarget.value);
            commitSearch(event.currentTarget.value);
          }}
        />
        <Select
          label="Status"
          placeholder="All statuses"
          clearable
          data={statusOptions}
          value={view.status}
          onChange={(value) => onChange({ status: value as OrderStatus | null })}
          renderOption={({ option }) => (
            <Group justify="space-between" wrap="nowrap" className={classes.statusOption}>
              <span>{option.label}</span>
              {statusCounts && (
                <Text size="xs" className={classes.count}>
                  {countFormat.format(statusCounts[option.value as OrderStatus])}
                </Text>
              )}
            </Group>
          )}
        />
        <DatePickerInput
          type="range"
          label="Created date"
          placeholder="Pick a date range"
          numberOfColumns={2}
          clearable
          valueFormat="MMM D, YYYY"
          maxDate={new Date()}
          value={range}
          onChange={handleRangeChange}
        />
      </div>

      {chips.length > 0 && (
        <Group gap="xs" aria-label="Active filters" role="group">
          {chips.map((chip) => (
            <Pill
              key={chip.key}
              size="md"
              withRemoveButton
              removeButtonProps={{ 'aria-label': `Remove filter ${chip.label}` }}
              onRemove={() => removeFilter(chip.patch)}
            >
              {chip.label}
            </Pill>
          ))}
          <Button
            variant="default"
            size="compact-sm"
            onClick={() =>
              removeFilter({ search: '', status: null, createdFrom: null, createdTo: null })
            }
          >
            Clear all
          </Button>
        </Group>
      )}
    </div>
  );
}
