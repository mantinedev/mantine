import { Mentions } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { VirtualList, virtualListFile } from '../../../shared/VirtualList';

const users = Array.from({ length: 5000 }, (_, i) => ({
  id: String(i),
  display: `Member ${i + 1}`,
}));

const code = `
import { Mentions } from '@mantine/core';
import { VirtualList } from './VirtualList';

const users = Array.from({ length: 5000 }, (_, i) => ({ id: String(i), display: \`Member \${i + 1}\` }));

function Demo() {
  return (
    <Mentions
      label="Comment"
      placeholder="Type @ to mention a member"
      anchorMode="left"
      virtualizer={VirtualList}
    >
      <Mentions.Mention trigger="@" data={users} />
    </Mentions>
  );
}
`;

function Demo() {
  return (
    <Mentions
      label="Comment"
      placeholder="Type @ to mention a member"
      anchorMode="left"
      virtualizer={VirtualList}
    >
      <Mentions.Mention trigger="@" data={users} />
    </Mentions>
  );
}

export const virtualized: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  maxWidth: 340,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, virtualListFile],
};
