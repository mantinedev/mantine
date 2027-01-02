import { useId } from 'react';
import { Stack, Text } from '@mantine/core';
import classes from './EditorSidebar.module.css';

interface SidebarSectionProps {
  title: string;
  value?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function SidebarSection({ title, value, action, children }: SidebarSectionProps) {
  const id = useId();

  return (
    <section className={classes.section} aria-labelledby={id}>
      <div className={classes.sectionHead}>
        <Text component="h3" id={id} className={classes.sectionTitle}>
          {title}
        </Text>
        {value && <Text className={classes.sectionValue}>{value}</Text>}
        {action}
      </div>
      <Stack gap="md" className={classes.sectionContent}>
        {children}
      </Stack>
    </section>
  );
}
