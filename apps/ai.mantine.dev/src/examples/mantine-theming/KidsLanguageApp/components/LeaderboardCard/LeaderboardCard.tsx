import { IconChevronRight } from '@tabler/icons-react';
import { Anchor, Divider, Group, Stack, Surface, Text, Title } from '@mantine/core';
import { getLeaderboard, useApp } from '../../state/app-state';
import { LeaderRow } from './LeaderRow';
import classes from './LeaderboardCard.module.css';

export function LeaderboardCard() {
  const { state, setPage } = useApp();
  const board = getLeaderboard(state.weekXp);
  const me = board.find((entry) => entry.isMe)!;
  const top = board.slice(0, 3);

  return (
    <Surface withBorder p="lg" component="section" aria-labelledby="leaders-title">
      <Group justify="space-between" wrap="nowrap">
        <Title order={3} id="leaders-title" className={classes.title}>
          This week
        </Title>
        <Anchor component="button" className={classes.link} onClick={() => setPage('leaderboard')}>
          Leaderboard
          <IconChevronRight size={18} aria-hidden />
        </Anchor>
      </Group>
      <Text size="sm" mb="sm">
        {me.rank === 1
          ? 'You are in first place!'
          : `You are in place ${me.rank} of ${board.length}`}
      </Text>
      <Stack gap={4}>
        {top.map((entry) => (
          <LeaderRow key={entry.id} entry={entry} />
        ))}
        {me.rank > 3 && (
          <>
            <Divider variant="dashed" my={4} />
            <LeaderRow entry={me} />
          </>
        )}
      </Stack>
    </Surface>
  );
}
