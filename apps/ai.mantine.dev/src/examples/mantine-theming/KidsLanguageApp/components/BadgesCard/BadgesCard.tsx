import { IconChevronRight } from '@tabler/icons-react';
import { Anchor, Group, Stack, Surface, Title } from '@mantine/core';
import { badges } from '../../data/profile';
import { useApp } from '../../state/app-state';
import { BadgeRow } from './BadgeRow';
import classes from './BadgesCard.module.css';

export function BadgesCard() {
  const { state, setPage } = useApp();
  const all = badges(state.streak);
  // The earned badges and the one in progress
  const shown = [...all.filter((b) => b.earnedOn), ...all.filter((b) => b.progress)].slice(0, 4);

  return (
    <Surface withBorder p="lg" component="section" aria-labelledby="badges-title">
      <Group justify="space-between" wrap="nowrap" mb="sm">
        <Title order={3} id="badges-title" className={classes.title}>
          Badges
        </Title>
        <Anchor component="button" className={classes.link} onClick={() => setPage('badges')}>
          All {all.length} badges
          <IconChevronRight size={18} aria-hidden />
        </Anchor>
      </Group>
      <Stack gap="md">
        {shown.map((badge) => (
          <BadgeRow key={badge.id} badge={badge} />
        ))}
      </Stack>
    </Surface>
  );
}
