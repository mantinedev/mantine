import { Mentions } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Mentions } from '@mantine/core';

function Demo() {
  return (
    <Mentions mode="static" label="Comment" defaultValue="Ask @[Walter White](walter) for an update.">
      <Mentions.Mention trigger="@" />
    </Mentions>
  );
}
`;

function Demo() {
  return (
    <Mentions
      mode="static"
      label="Comment"
      defaultValue="Ask @[Walter White](walter) for an update."
    >
      <Mentions.Mention trigger="@" />
    </Mentions>
  );
}

export const staticMode: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
};
