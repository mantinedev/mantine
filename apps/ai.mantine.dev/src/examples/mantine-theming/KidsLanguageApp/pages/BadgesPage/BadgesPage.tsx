import { SimpleGrid, Surface } from '@mantine/core';
import { BadgeRow } from '../../components/BadgesCard/BadgeRow';
import { badges } from '../../data/profile';
import { useApp } from '../../state/app-state';
import { PageHeader } from '../PageHeader/PageHeader';
import classes from './BadgesPage.module.css';

export function BadgesPage() {
  const { state } = useApp();
  const all = badges(state.streak);
  const earned = all.filter((b) => b.earnedOn).length;

  return (
    <div className={classes.page}>
      <PageHeader
        title="Badges"
        description={`You earned ${earned} of ${all.length} badges. Keep going to collect them all!`}
      />
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        {all.map((badge) => (
          <Surface key={badge.id} withBorder p="md">
            <BadgeRow badge={badge} />
          </Surface>
        ))}
      </SimpleGrid>
    </div>
  );
}
