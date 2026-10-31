import { Accordion, Paper, Text } from '@mantine/core';

export function WorkspaceFaqCard() {
  return (
    <Paper withBorder>
      <Accordion defaultValue="estimates">
        <Accordion.Item value="estimates">
          <Accordion.Control>How are estimates calculated?</Accordion.Control>
          <Accordion.Panel>
            <Text size="sm">
              Estimates use the median cycle time of the last 30 closed tasks with the same labels.
            </Text>
          </Accordion.Panel>
        </Accordion.Item>
        <Accordion.Item value="guests">
          <Accordion.Control>Can guests see private projects?</Accordion.Control>
          <Accordion.Panel>
            <Text size="sm">No. Guests only see projects they were invited to.</Text>
          </Accordion.Panel>
        </Accordion.Item>
        <Accordion.Item value="export">
          <Accordion.Control>How do I export tasks?</Accordion.Control>
          <Accordion.Panel>
            <Text size="sm">Open Reports and choose CSV or JSON in the export menu.</Text>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Paper>
  );
}
