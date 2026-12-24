import { Badge, Group } from '@mantine/core';
import { LEVELS, TOPIC_LABELS, type Talk } from '../../data/speakers';

interface TalkBadgesProps {
  talk: Talk;
}

export function TalkBadges({ talk }: TalkBadgesProps) {
  const level = LEVELS[talk.level];
  return (
    <Group gap={6}>
      <Badge variant="dot" color={level.color} size="sm">
        {level.label}
      </Badge>
      {talk.topics.map((topic) => (
        <Badge key={topic} variant="default" size="sm">
          {TOPIC_LABELS[topic]}
        </Badge>
      ))}
    </Group>
  );
}
