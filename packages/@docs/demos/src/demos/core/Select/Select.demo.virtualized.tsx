import { Select } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode, VirtualList, virtualListFile } from '../../../shared/VirtualList';

const code = `
import { Select } from '@mantine/core';
import { VirtualList } from './VirtualList';

${dataCode}

function Demo() {
  return (
    <Select
      label="Choose an option"
      placeholder="Pick from 10,000 options"
      data={data}
      virtualizer={VirtualList}
    />
  );
}
`;

function Demo() {
  return (
    <Select
      label="Choose an option"
      placeholder="Pick from 10,000 options"
      data={data}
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
