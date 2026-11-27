import { Mentions } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Mentions } from '@mantine/core';

async function searchUsers(query: string) {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const users = [{ id: 'walter', display: 'Walter White' }];
  return users.filter((user) => user.display.toLowerCase().includes(query.toLowerCase()));
}

function Demo() {
  return (
    <Mentions label="Search users" placeholder="Type @ to start a search" loadingMessage="Searching users…">
      <Mentions.Mention trigger="@" data={searchUsers} />
    </Mentions>
  );
}
`;

async function searchUsers(query: string) {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const users = [{ id: 'walter', display: 'Walter White' }];
  return users.filter((user) => user.display.toLowerCase().includes(query.toLowerCase()));
}

function Demo() {
  return (
    <Mentions
      label="Search users"
      placeholder="Type @ to start a search"
      loadingMessage="Searching users…"
    >
      <Mentions.Mention trigger="@" data={searchUsers} />
    </Mentions>
  );
}

export const loading: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
};
