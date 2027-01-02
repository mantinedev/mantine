import { Text, Title } from '@mantine/core';
import classes from './SectionHead.module.css';

interface SectionHeadProps {
  id: string;
  kicker?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  onBand?: boolean;
}

export function SectionHead({ id, kicker, title, description, onBand }: SectionHeadProps) {
  return (
    <div className={classes.root} data-on-band={onBand || undefined}>
      {kicker && <Text className={classes.kicker}>{kicker}</Text>}
      <Title order={2} id={id} className={classes.title}>
        {title}
      </Title>
      {description && <Text className={classes.description}>{description}</Text>}
    </div>
  );
}
