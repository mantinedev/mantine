import { IconDownload, IconPlus } from '@tabler/icons-react';
import { Button, Group, Text, Title } from '@mantine/core';
import classes from './PageHeader.module.css';

interface PageHeaderProps {
  roasteryName: string;
  onExport: () => void;
  onNewOrder: () => void;
}

export function PageHeader({ roasteryName, onExport, onNewOrder }: PageHeaderProps) {
  return (
    <div className={classes.header}>
      <div className={classes.text}>
        <Title order={1}>Wholesale orders</Title>
        <Text size="sm" className={classes.description}>
          Café orders for the {roasteryName} roastery. Plan this week&apos;s roasting and dispatch
          with the roasters.
        </Text>
      </div>
      <Group gap="xs" wrap="nowrap" className={classes.actions}>
        <Button variant="default" leftSection={<IconDownload size={16} />} onClick={onExport}>
          Export CSV
        </Button>
        <Button leftSection={<IconPlus size={16} />} onClick={onNewOrder}>
          New order
        </Button>
      </Group>
    </div>
  );
}
