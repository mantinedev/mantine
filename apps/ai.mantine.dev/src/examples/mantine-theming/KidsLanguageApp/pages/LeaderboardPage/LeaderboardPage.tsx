import { Stack, Surface } from '@mantine/core';
import { LeaderRow } from '../../components/LeaderboardCard/LeaderRow';
import { getLeaderboard, useApp } from '../../state/app-state';
import { PageHeader } from '../PageHeader/PageHeader';
import classes from './LeaderboardPage.module.css';

export function LeaderboardPage() {
  const { state } = useApp();
  const board = getLeaderboard(state.weekXp);

  return (
    <div className={classes.page}>
      <PageHeader
        title="Leaderboard"
        description="XP you and your friends earned this week. A new week starts on Monday."
      />
      <Surface withBorder p="sm">
        <Stack gap={4}>
          {board.map((entry) => (
            <LeaderRow key={entry.id} entry={entry} />
          ))}
        </Stack>
      </Surface>
    </div>
  );
}
