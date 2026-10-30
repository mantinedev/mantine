import { Code, Stack, Text } from '@mantine/core';
import type { TimeOffRequest } from './types';

interface SubmittedRequestProps {
  request: TimeOffRequest;
  requests: TimeOffRequest[];
}

export function SubmittedRequest({ request, requests }: SubmittedRequestProps) {
  return (
    <Stack gap="xs">
      <Text size="sm" fw={500}>
        Submitted request
      </Text>
      <Code block>{JSON.stringify({ request, requests }, null, 2)}</Code>
    </Stack>
  );
}
