import { Button, Paper, Stepper, Title } from '@mantine/core';

export function GettingStartedCard() {
  return (
    <Paper withBorder p="md">
      <Title order={3} size="h4" mb="md">
        Set up your workspace
      </Title>
      <Stepper active={2} orientation="vertical" size="sm">
        <Stepper.Step label="Create a project" description="Billing" />
        <Stepper.Step label="Invite your team" description="4 members joined" />
        <Stepper.Step label="Connect GitHub" description="Link pull requests to tasks" />
        <Stepper.Step label="Plan the first sprint" description="Pick tasks for two weeks" />
      </Stepper>
      <Button mt="md" fullWidth>
        Connect GitHub
      </Button>
    </Paper>
  );
}
