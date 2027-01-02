import { Mentions } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Mentions } from '@mantine/core';

function Demo() {
  return (
    <Mentions label="Search users" placeholder="Type @ to see the empty state" nothingFoundMessage="No users found">
      <Mentions.Mention trigger="@" data={[]} />
    </Mentions>
  );
}
`;

function Demo() {
  return (
    <Mentions
      label="Search users"
      placeholder="Type @ to see the empty state"
      nothingFoundMessage="No users found"
    >
      <Mentions.Mention trigger="@" data={[]} />
    </Mentions>
  );
}

export const empty: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
};
