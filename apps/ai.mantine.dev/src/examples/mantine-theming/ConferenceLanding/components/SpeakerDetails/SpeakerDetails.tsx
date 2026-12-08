import {
  IconBrandBluesky,
  IconBrandGithub,
  IconCalendarEvent,
  IconWorld,
} from '@tabler/icons-react';
import { ActionIcon, Button, Divider, Group, Stack, Text, Title, Tooltip } from '@mantine/core';
import { formatTime } from '../../data/event';
import { ROOM_LABELS, SCHEDULED_TALKS_BY_ID } from '../../data/schedule';
import type { Speaker } from '../../data/speakers';
import { SpeakerPhoto } from '../SpeakerPhoto/SpeakerPhoto';
import { TalkBadges } from '../TalkBadges/TalkBadges';
import classes from './SpeakerDetails.module.css';

const LINKS = [
  { key: 'github', label: 'GitHub', icon: IconBrandGithub },
  { key: 'bluesky', label: 'Bluesky', icon: IconBrandBluesky },
  { key: 'website', label: 'Website', icon: IconWorld },
] as const;

interface SpeakerDetailsProps {
  speaker: Speaker;
  onShowInSchedule: (talkId: string) => void;
}

export function SpeakerDetails({ speaker, onShowInSchedule }: SpeakerDetailsProps) {
  const slot = SCHEDULED_TALKS_BY_ID[speaker.id];
  const links = LINKS.filter((link) => speaker.links[link.key]);

  return (
    <Stack gap="lg">
      <div className={classes.header}>
        <div className={classes.photo}>
          <SpeakerPhoto speaker={speaker} />
        </div>
        <div>
          <Text className={classes.role}>
            {speaker.role}, {speaker.company}
          </Text>
          <Text size="sm">{speaker.city}</Text>
          {links.length > 0 && (
            <Group gap={6} mt="sm">
              {links.map((link) => (
                <Tooltip key={link.key} label={link.label}>
                  <ActionIcon
                    component="a"
                    href={speaker.links[link.key]}
                    target="_blank"
                    rel="noreferrer"
                    size="lg"
                    aria-label={`${speaker.name} on ${link.label}`}
                  >
                    <link.icon size={18} stroke={1.8} />
                  </ActionIcon>
                </Tooltip>
              ))}
            </Group>
          )}
        </div>
      </div>

      <Text>{speaker.bio}</Text>

      <Divider variant="dashed" />

      <Stack gap="sm">
        <Title order={4}>{slot?.keynote ?? 'Talk'}</Title>
        <Text className={classes.talkTitle}>{speaker.talk.title}</Text>
        <TalkBadges talk={speaker.talk} />
        <Text>{speaker.talk.abstract}</Text>
      </Stack>

      {slot && (
        <Group justify="space-between" className={classes.footer} gap="sm">
          <Text size="sm" className={classes.when}>
            {formatTime(slot.start)}–{formatTime(slot.end)} · {ROOM_LABELS[slot.room]}
          </Text>
          <Button
            variant="default"
            leftSection={<IconCalendarEvent size={18} stroke={1.8} />}
            onClick={() => onShowInSchedule(slot.id)}
          >
            Show in the schedule
          </Button>
        </Group>
      )}
    </Stack>
  );
}
