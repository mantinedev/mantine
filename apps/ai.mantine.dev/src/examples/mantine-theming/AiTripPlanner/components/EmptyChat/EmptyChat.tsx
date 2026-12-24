import { IconBeach, IconBuildingArch, IconMoodKid, IconTrain } from '@tabler/icons-react';
import { Card, Text, ThemeIcon, Title } from '@mantine/core';
import { suggestedPrompts, user } from '../../data/mock';
import type { SuggestedPrompt } from '../../data/types';
import classes from './EmptyChat.module.css';

const ICONS: Record<SuggestedPrompt['icon'], { icon: typeof IconBeach; color: string }> = {
  city: { icon: IconBuildingArch, color: 'grape' },
  beach: { icon: IconBeach, color: 'cyan' },
  train: { icon: IconTrain, color: 'green' },
  family: { icon: IconMoodKid, color: 'orange' },
};

function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 5) {
    return 'Good evening';
  }
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export function EmptyChat({ onPick }: { onPick: (prompt: string) => void }) {
  const firstName = user.name.split(' ')[0];

  return (
    <div className={classes.root}>
      <Title order={1} className={classes.title}>
        {greeting()}, {firstName}
      </Title>
      <Text size="lg" mt="xs">
        Where would you like to go next? Tell me what you have in mind, or start from an idea.
      </Text>

      <div className={classes.grid}>
        {suggestedPrompts.map((prompt) => {
          const { icon: Icon, color } = ICONS[prompt.icon];
          return (
            <Card
              key={prompt.id}
              component="button"
              type="button"
              onClick={() => onPick(prompt.prompt)}
              className={classes.card}
            >
              <ThemeIcon variant="default" size="lg" aria-hidden>
                <Icon size={18} color={`var(--mantine-color-${color}-text)`} />
              </ThemeIcon>
              <Text className={classes.cardTitle} mt="sm">
                {prompt.title}
              </Text>
              <Text size="sm" mt={4}>
                {prompt.prompt}
              </Text>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
