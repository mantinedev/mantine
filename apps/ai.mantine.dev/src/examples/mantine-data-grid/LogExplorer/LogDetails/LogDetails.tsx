import { IconCheck, IconCopy } from '@tabler/icons-react';
import { Button, Code, CopyButton, Group, Stack, Text } from '@mantine/core';
import type { LogEntry } from '../generate-logs';
import classes from './LogDetails.module.css';

interface LogDetailsProps {
  entry: LogEntry;
}

export function LogDetails({ entry }: LogDetailsProps) {
  const json = JSON.stringify(entry.payload, null, 2);

  return (
    <Stack gap="sm" className={classes.root}>
      <div>
        <Text size="xs" fw={500}>
          Message
        </Text>
        <Text size="sm" className={classes.message}>
          {entry.message}
        </Text>
      </div>

      <div>
        <Group justify="space-between" mb={4}>
          <Text size="xs" fw={500}>
            Payload
          </Text>
          <CopyButton value={json}>
            {({ copied, copy }) => (
              <Button
                size="compact-xs"
                variant="default"
                leftSection={copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                onClick={copy}
              >
                {copied ? 'Copied' : 'Copy JSON'}
              </Button>
            )}
          </CopyButton>
        </Group>
        <Code block>{json}</Code>
      </div>
    </Stack>
  );
}
