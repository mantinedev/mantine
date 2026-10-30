import { useMemo, useState } from 'react';
import { GroupingState, SortingState, Updater } from '@tanstack/react-table';
import { Stack, Text, useModal } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { useMediaQuery } from '@mantine/hooks';
import { columns } from './columns';
import { generateFinds } from './data';
import { DeleteFindConfirm } from './DeleteFindConfirm';
import { EditFindForm } from './EditFindForm';
import { FindCard } from './FindCard/FindCard';
import { FindsRegisterContext } from './FindsRegister.context';
import { MoveFindForm } from './MoveFindForm';
import { RegisterToolbar } from './RegisterToolbar/RegisterToolbar';
import { Find, GroupingMode, Layer } from './types';
import { moveFindToLayer } from './utils';

const GROUPING_COLUMNS: Record<GroupingMode, GroupingState> = {
  location: ['trench', 'layer'],
  material: ['material'],
  none: [],
};

function getGroupingMode(grouping: GroupingState) {
  const key = grouping.join();
  return (Object.keys(GROUPING_COLUMNS) as GroupingMode[]).find(
    (mode) => GROUPING_COLUMNS[mode].join() === key
  );
}

function resolve<T>(updater: Updater<T>, current: T) {
  return typeof updater === 'function' ? (updater as (value: T) => T)(current) : updater;
}

// Grouped columns always lead the sort so groups keep their order (layers by depth) while the
// sort picked in a column menu orders the finds inside each group
function withGroupSorting(sorting: SortingState, grouping: string[]): SortingState {
  return [
    ...grouping.map((id) => sorting.find((item) => item.id === id) ?? { id, desc: false }),
    ...sorting.filter((item) => !grouping.includes(item.id)),
  ];
}

interface FindsRegisterProps {
  initialFinds?: Find[];
}

export function FindsRegister({ initialFinds }: FindsRegisterProps) {
  const [finds, setFinds] = useState<Find[]>(() => initialFinds ?? generateFinds());
  const [grouping, setGrouping] = useState<GroupingState>(GROUPING_COLUMNS.location);
  const [userSorting, setUserSorting] = useState<SortingState>([]);
  const listView = useMediaQuery('(max-width: 47.99em)') ?? false;
  const modal = useModal();

  const sorting = useMemo(() => withGroupSorting(userSorting, grouping), [userSorting, grouping]);

  const store = useDataGrid({
    data: finds,
    columns,
    getRowId: (row) => row.id,
    withGlobalFilter: true,
    withColumnVisibility: true,
    withColumnPinning: true,
    sorting,
    onSortingChange: (updater) => setUserSorting(resolve(updater, sorting)),
    enableMultiSort: false,
    grouping,
    onGroupingChange: (updater) => setGrouping((current) => resolve(updater, current)),
    tableOptions: {
      autoResetExpanded: false,
      initialState: { expanded: true, columnPinning: { start: [], end: ['actions'] } },
    },
  });

  const controlSize = store.getControlSize();
  const context = useMemo(() => {
    const handleEdit = (find: Find) => {
      modal.open({
        title: `Edit find ${find.number}`,
        size: 'lg',
        fullScreenBelow: 'sm',
        closeOnClickOutside: false,
        children: (
          <EditFindForm
            find={find}
            onSave={(updated) => {
              setFinds((current) =>
                current.map((item) => (item.id === updated.id ? updated : item))
              );
              modal.close();
            }}
          />
        ),
      });
    };

    const handleMove = (find: Find) => {
      modal.open({
        title: `Move find ${find.number}`,
        size: 'md',
        fullScreenBelow: undefined,
        closeOnClickOutside: false,
        children: (
          <MoveFindForm
            find={find}
            finds={finds}
            onMove={(layer: Layer) => {
              setFinds((current) => moveFindToLayer(current, find.id, layer));
              modal.close();
            }}
          />
        ),
      });
    };

    const handleDelete = (find: Find) => {
      modal.open({
        title: `Delete find ${find.number}?`,
        size: 'md',
        fullScreenBelow: undefined,
        closeOnClickOutside: true,
        children: (
          <DeleteFindConfirm
            find={find}
            onConfirm={() => {
              setFinds((current) => current.filter((item) => item.id !== find.id));
              modal.close();
            }}
          />
        ),
      });
    };

    return {
      controlSize,
      listView,
      onEdit: handleEdit,
      onMove: handleMove,
      onDelete: handleDelete,
    };
  }, [controlSize, listView, finds, modal]);

  return (
    <FindsRegisterContext.Provider value={context}>
      <DataGrid
        store={store}
        stickyHeader
        highlightOnHover
        withColumnMenu
        withTintedGroupRows
        listView={listView ? 'cards' : false}
        renderListItem={({ row }) => <FindCard find={row.original} />}
        emptyState={({ isFiltered }) => (
          <Stack align="center" gap={4} py="xl">
            <Text fw={500}>{isFiltered ? 'No finds match the filters' : 'No finds recorded'}</Text>
            {isFiltered && <Text size="sm">Change the search or clear the filters</Text>}
          </Stack>
        )}
      >
        <DataGrid.Toolbar>
          <RegisterToolbar
            store={store}
            grouping={getGroupingMode(grouping)}
            onGroupingChange={(mode) => setGrouping(GROUPING_COLUMNS[mode])}
          />
        </DataGrid.Toolbar>
      </DataGrid>
    </FindsRegisterContext.Provider>
  );
}
