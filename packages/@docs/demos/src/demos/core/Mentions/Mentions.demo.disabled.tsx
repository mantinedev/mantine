import { Mentions } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Mentions } from '@mantine/core';

function Demo() {
  return (
    <Mentions disabled label="Comment" defaultValue="Ask @[Walter White](walter) for an update.">
      <Mentions.Mention trigger="@" />
    </Mentions>
  );
}
`;

function Demo() {
  return (
    <Mentions disabled label="Comment" defaultValue="Ask @[Walter White](walter) for an update.">
      <Mentions.Mention trigger="@" />
    </Mentions>
  );
}

export const disabled: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
};
