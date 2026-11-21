import { IconLock } from '@tabler/icons-react';
import { Avatar, Button, Progress, SimpleGrid, Stat, Surface, Text, Title } from '@mantine/core';
import { CHILD, LEVEL_SIZE, levelOf } from '../../data/profile';
import { useApp } from '../../state/app-state';
import classes from './ProfilePage.module.css';

export function ProfilePage() {
  const { state, openParentsArea } = useApp();
  const { level, inLevel } = levelOf(state.xp);
  const lessonsDone = Object.keys(state.stars).length;

  return (
    <div className={classes.page}>
      <div className={classes.hero}>
        <Avatar color={CHILD.avatarColor} size={96} className={classes.avatar}>
          <span className="emoji" aria-hidden>
            {CHILD.avatar}
          </span>
        </Avatar>
        <div className={classes.texts}>
          <Title order={1} className={classes.name}>
            {CHILD.name}
          </Title>
          <Text>
            Learning {CHILD.language} <CHILD.LanguageFlag aria-hidden style={{ width: '1em' }} /> ·
            Level {level}
          </Text>
          <Progress
            mt="xs"
            size="lg"
            radius="xl"
            value={(inLevel / LEVEL_SIZE) * 100}
            aria-label={`${inLevel} of ${LEVEL_SIZE} XP to level ${level + 1}`}
          />
          <Text size="sm" mt={4}>
            {inLevel} of {LEVEL_SIZE} XP to level {level + 1}
          </Text>
        </div>
      </div>

      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm" mt="xl">
        <Surface withBorder p="md">
          <Stat label="Total XP" value={state.xp} thousandSeparator="," />
        </Surface>
        <Surface withBorder p="md">
          <Stat label="Streak" value={state.streak} suffix=" days" />
        </Surface>
        <Surface withBorder p="md">
          <Stat label="Lessons done" value={lessonsDone} />
        </Surface>
        <Surface withBorder p="md">
          <Stat label="Gems" value={state.gems} />
        </Surface>
      </SimpleGrid>

      <Button
        variant="default"
        mt="xl"
        leftSection={<IconLock size={20} />}
        onClick={openParentsArea}
      >
        Parents' area
      </Button>
    </div>
  );
}
