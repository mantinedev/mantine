import { Text, Title } from '@mantine/core';
import classes from './PageHeader.module.css';

export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className={classes.root}>
      <Title order={1} className={classes.title}>
        {title}
      </Title>
      <Text size="sm">{description}</Text>
    </header>
  );
}
