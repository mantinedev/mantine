import { IconFilter } from '@tabler/icons-react';
import { Badge, Button, Group, MultiSelect, Popover, Stack } from '@mantine/core';
import type { DataGridStore } from '@mantine/data-grid';
import { LOG_LEVELS, SERVICES, type LogEntry } from './generate-logs';

interface LogFiltersProps {
  store: DataGridStore<LogEntry>;
}

const FILTERS = [
  { id: 'level', label: 'Level', placeholder: 'Any level', data: LOG_LEVELS },
  { id: 'service', label: 'Service', placeholder: 'Any service', data: SERVICES },
];

export function LogFilters({ store }: LogFiltersProps) {
  const activeCount = store.getColumnFilters().length;

  return (
    <Popover position="bottom-start" shadow="md">
      <Popover.Target>
        <Button
          size={store.getControlSize()}
          variant="default"
          leftSection={<IconFilter size={14} />}
          rightSection={
            activeCount > 0 ? (
              <Badge size="xs" circle>
                {activeCount}
              </Badge>
            ) : null
          }
        >
          Filters
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack gap="sm" w={280}>
          {FILTERS.map((filter) => {
            const value = (store.getColumnFilterValue(filter.id) as string[] | undefined) ?? [];
            return (
              <MultiSelect
                key={filter.id}
                label={filter.label}
                placeholder={value.length ? undefined : filter.placeholder}
                data={filter.data}
                value={value}
                onChange={(next) =>
                  store.setColumnFilter(filter.id, next.length ? next : undefined)
                }
                comboboxProps={{ withinPortal: false }}
              />
            );
          })}
          <Group justify="flex-end">
            <Button
              size="xs"
              variant="default"
              disabled={activeCount === 0}
              onClick={() => store.resetColumnFilters()}
            >
              Clear filters
            </Button>
          </Group>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}
