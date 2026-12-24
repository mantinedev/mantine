import { Mentions } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Mentions } from '@mantine/core';

function Demo() {
  return (
    <Mentions label="Search users" placeholder="Type @ to see the error state" errorMessage="Could not load users">
      <Mentions.Mention trigger="@" data={() => Promise.reject(new Error('Search failed'))} />
    </Mentions>
  );
}
`;

function Demo() {
  return (
    <Mentions
      label="Search users"
      placeholder="Type @ to see the error state"
      errorMessage="Could not load users"
    >
      <Mentions.Mention trigger="@" data={() => Promise.reject(new Error('Search failed'))} />
    </Mentions>
  );
}

export const error: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
};
