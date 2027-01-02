import { useRef, useState } from 'react';
import { Button, Code, Mentions, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useRef, useState } from 'react';
import { Button, Code, Mentions, Stack, Text } from '@mantine/core';

function Demo() {
  const sample = useRef<HTMLTextAreaElement>(null);
  const comment = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState('');

  function copySample() {
    sample.current?.focus();
    sample.current?.select();
    if (document.execCommand('copy')) {
      comment.current?.focus();
    }
  }

  return (
    <Stack>
      <Mentions ref={sample} label="Sample" readOnly defaultValue="Ask @[Walter White](walter) for an update.">
        <Mentions.Mention trigger="@" />
      </Mentions>
      <Button onClick={copySample} variant="default" style={{ alignSelf: 'start' }}>
        Copy sample
      </Button>
      <Mentions
        ref={comment}
        label="Comment"
        placeholder="Paste the sample here"
        value={value}
        onChange={(payload) => setValue(payload.value)}
      >
        <Mentions.Mention trigger="@" />
      </Mentions>
      <div>
        <Text size="sm">Stored value</Text>
        <Code block>{value || '""'}</Code>
      </div>
    </Stack>
  );
}
`;

function Demo() {
  const sample = useRef<HTMLTextAreaElement>(null);
  const comment = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState('');

  function copySample() {
    sample.current?.focus();
    sample.current?.select();
    if (document.execCommand('copy')) {
      comment.current?.focus();
    }
  }

  return (
    <Stack>
      <Mentions
        ref={sample}
        label="Sample"
        readOnly
        defaultValue="Ask @[Walter White](walter) for an update."
      >
        <Mentions.Mention trigger="@" />
      </Mentions>
      <Button onClick={copySample} variant="default" style={{ alignSelf: 'start' }}>
        Copy sample
      </Button>
      <Mentions
        ref={comment}
        label="Comment"
        placeholder="Paste the sample here"
        value={value}
        onChange={(payload) => setValue(payload.value)}
      >
        <Mentions.Mention trigger="@" />
      </Mentions>
      <div>
        <Text size="sm">Stored value</Text>
        <Code block>{value || '""'}</Code>
      </div>
    </Stack>
  );
}

export const copyPaste: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 400,
};
