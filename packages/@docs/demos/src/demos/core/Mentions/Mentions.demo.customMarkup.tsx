import { useState } from 'react';
import { Code, Mentions, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useState } from 'react';
import { Code, Mentions, Text } from '@mantine/core';

const users = [{ id: 'walter' }, { id: 'jesse' }];

function Demo() {
  const [value, setValue] = useState('Assigned to {{walter}}');

  return (
    <>
      <Mentions label="Comment" value={value} onChange={(payload) => setValue(payload.value)}>
        <Mentions.Mention trigger="@" markup="{{__id__}}" data={users} />
      </Mentions>
      <Text size="sm" mt="sm">Stored value</Text>
      <Code block>{value}</Code>
    </>
  );
}
`;

const users = [{ id: 'walter' }, { id: 'jesse' }];

function Demo() {
  const [value, setValue] = useState('Assigned to {{walter}}');

  return (
    <>
      <Mentions label="Comment" value={value} onChange={(payload) => setValue(payload.value)}>
        <Mentions.Mention trigger="@" markup="{{__id__}}" data={users} />
      </Mentions>
      <Text size="sm" mt="sm">
        Stored value
      </Text>
      <Code block>{value}</Code>
    </>
  );
}

export const customMarkup: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
};
