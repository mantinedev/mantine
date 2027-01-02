import { MultiSelect } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode, VirtualList, virtualListFile } from '../../../shared/VirtualList';

const code = `
import { MultiSelect } from '@mantine/core';
import { VirtualList } from './VirtualList';

${dataCode}

function Demo() {
  return (
    <MultiSelect
      label="Choose options"
      placeholder="Search 10,000 options"
      data={data}
      searchable
      hidePickedOptions
      virtualizer={VirtualList}
    />
  );
}
`;

function Demo() {
  return (
    <MultiSelect
      label="Choose options"
      placeholder="Search 10,000 options"
      data={data}
      searchable
      hidePickedOptions
      virtualizer={VirtualList}
    />
  );
}

export const virtualized: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  maxWidth: 340,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, virtualListFile],
};
