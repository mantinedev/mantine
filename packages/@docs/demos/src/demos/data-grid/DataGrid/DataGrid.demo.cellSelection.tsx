import { useState } from 'react';
import { Button, Modal, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { useClipboard } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { Button, Modal, Text } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const clipboard = useClipboard();
  const [showValues, setShowValues] = useState(false);
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'salary', header: 'Salary' },
      { accessorKey: 'status', header: 'Status' },
    ],
    withCellSelection: true,
  });

  const count = store.table.getSelectedCellCount();
  const getRanges = () => store.table.getSelectedCellRangesData();
  const copyValues = () => clipboard.copy(
    getRanges().map((range) => range.map((row) => row.join('\\t')).join('\\n')).join('\\n\\n')
  );

  return (
    <>
      <DataGrid store={store}>
        <DataGrid.Toolbar>
          {count > 0 ? (
            <>
              <Text size="sm">Selected: {count}</Text>
              <Button variant="default" size="grid-toolbar" onClick={copyValues}>
                {clipboard.copied ? 'Copied' : 'Copy cells'}
              </Button>
              <Button variant="default" size="grid-toolbar" onClick={() => setShowValues(true)}>Show unique values</Button>
              <Button variant="subtle" size="grid-toolbar" onClick={() => store.table.resetCellSelection(true)}>Clear selection</Button>
            </>
          ) : <Text size="sm">Select cells to see actions</Text>}
        </DataGrid.Toolbar>
      </DataGrid>
      <Modal opened={showValues} onClose={() => setShowValues(false)} title="Unique cell values">
        {showValues && [...new Set(getRanges().flat(2).map(String))].map((value) => (
          <Text key={value} size="sm">{value}</Text>
        ))}
      </Modal>
    </>
  );
}
`;

function Demo() {
  const clipboard = useClipboard();
  const [showValues, setShowValues] = useState(false);
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'salary', header: 'Salary' },
      { accessorKey: 'status', header: 'Status' },
    ],
    withCellSelection: true,
  });

  const count = store.table.getSelectedCellCount();
  const getRanges = () => store.table.getSelectedCellRangesData();
  const copyValues = () =>
    clipboard.copy(
      getRanges()
        .map((range) => range.map((row) => row.join('\t')).join('\n'))
        .join('\n\n')
    );

  return (
    <>
      <DataGrid store={store}>
        <DataGrid.Toolbar>
          {count > 0 ? (
            <>
              <Text size="sm">Selected: {count}</Text>
              <Button variant="default" size="grid-toolbar" onClick={copyValues}>
                {clipboard.copied ? 'Copied' : 'Copy cells'}
              </Button>
              <Button variant="default" size="grid-toolbar" onClick={() => setShowValues(true)}>
                Show unique values
              </Button>
              <Button
                variant="subtle"
                size="grid-toolbar"
                onClick={() => store.table.resetCellSelection(true)}
              >
                Clear selection
              </Button>
            </>
          ) : (
            <Text size="sm">Select cells to see actions</Text>
          )}
        </DataGrid.Toolbar>
      </DataGrid>
      <Modal opened={showValues} onClose={() => setShowValues(false)} title="Unique cell values">
        {showValues &&
          [...new Set(getRanges().flat(2).map(String))].map((value) => (
            <Text key={value} size="sm">
              {value}
            </Text>
          ))}
      </Modal>
    </>
  );
}

export const cellSelection: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
