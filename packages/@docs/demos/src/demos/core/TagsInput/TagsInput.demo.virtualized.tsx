import { TagsInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode, VirtualList, virtualListFile } from '../../../shared/VirtualList';

const code = `
import { TagsInput } from '@mantine/core';
import { VirtualList } from './VirtualList';

${dataCode}

function Demo() {
  return (
    <TagsInput
      label="Tags"
      placeholder="Pick a suggestion or enter a new tag"
      data={data}
      virtualizer={VirtualList}
    />
  );
}
`;

function Demo() {
  return (
    <TagsInput
      label="Tags"
      placeholder="Pick a suggestion or enter a new tag"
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
