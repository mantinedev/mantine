import { Autocomplete } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode, VirtualList, virtualListFile } from '../../../shared/VirtualList';

const code = `
import { Autocomplete } from '@mantine/core';
import { VirtualList } from './VirtualList';

${dataCode}

function Demo() {
  return (
    <Autocomplete
      label="Search 10,000 options"
      placeholder="Type an option number"
      data={data}
      virtualizer={VirtualList}
    />
  );
}
`;

function Demo() {
  return (
    <Autocomplete
      label="Search 10,000 options"
      placeholder="Type an option number"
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
