import { Mentions } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Mentions } from '@mantine/core';

const users = [{ id: 'walter', display: 'Walter White' }, { id: 'jesse', display: 'Jesse Pinkman' }];

function Demo() {
  return (
    <Mentions label="Comment" defaultValue="Assigned to @[Walter White](walter)">
      <Mentions.Mention
        trigger="@"
        data={users}
        displayTransform={(_id, display) => display.split(' ')[0]}
      />
    </Mentions>
  );
}
`;

const users = [
  { id: 'walter', display: 'Walter White' },
  { id: 'jesse', display: 'Jesse Pinkman' },
];

function Demo() {
  return (
    <Mentions label="Comment" defaultValue="Assigned to @[Walter White](walter)">
      <Mentions.Mention
        trigger="@"
        data={users}
        displayTransform={(_id, display) => display.split(' ')[0]}
      />
    </Mentions>
  );
}

export const displayTransform: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
};
