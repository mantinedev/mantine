import cx from 'clsx';
import { Text, Title } from '@mantine/core';
import classes from './HomeSectionHeader.module.css';

interface HomeSectionHeaderProps {
  title: React.ReactNode;
  description: React.ReactNode;

  /** Centers the title and the description */
  centered?: boolean;

  className?: string;
}

export function HomeSectionHeader({
  title,
  description,
  centered,
  className,
}: HomeSectionHeaderProps) {
  return (
    <div className={cx(classes.root, className)} data-centered={centered || undefined}>
      <Title order={2} className={classes.title}>
        {title}
      </Title>
      <Text className={classes.description}>{description}</Text>
    </div>
  );
}
