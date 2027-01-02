import { Text } from '@mantine/core';
import classes from './DangerRow.module.css';

interface DangerRowProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export function DangerRow({ title, description, children }: DangerRowProps) {
  return (
    <div className={classes.row}>
      <div className={classes.texts}>
        <Text size="sm" className={classes.title}>
          {title}
        </Text>
        <Text size="xs">{description}</Text>
      </div>
      <div className={classes.action}>{children}</div>
    </div>
  );
}
