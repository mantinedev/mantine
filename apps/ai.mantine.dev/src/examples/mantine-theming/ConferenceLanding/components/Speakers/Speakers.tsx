import { useState } from 'react';
import { Chip, Group, Text, useModal } from '@mantine/core';
import { SPEAKERS, TOPICS, type Speaker, type Topic } from '../../data/speakers';
import { useScheduleFocus } from '../../lib/schedule-focus';
import { SectionHead } from '../SectionHead/SectionHead';
import { SpeakerCard } from '../SpeakerCard/SpeakerCard';
import { SpeakerDetails } from '../SpeakerDetails/SpeakerDetails';
import classes from './Speakers.module.css';

export function Speakers() {
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const modal = useModal({ size: 'lg', fullScreenBelow: 'xs' });
  const { focusTalk } = useScheduleFocus();

  const visible =
    topic === 'all' ? SPEAKERS : SPEAKERS.filter((speaker) => speaker.talk.topics.includes(topic));

  const showInSchedule = (talkId: string) => {
    modal.close();
    focusTalk(talkId);
  };

  const openSpeaker = (speaker: Speaker) =>
    modal.open({
      title: speaker.name,
      children: <SpeakerDetails speaker={speaker} onShowInSchedule={showInSchedule} />,
    });

  return (
    <section className={classes.root} id="speakers" aria-labelledby="speakers-title">
      <SectionHead
        id="speakers-title"
        kicker="12 speakers"
        title="People who ship for millions"
        description="Engineers from product teams, studios and newsrooms across Europe and beyond, talking about the work, not the hype."
      />

      <Chip.Group value={topic} onChange={(value) => setTopic(value as Topic | 'all')}>
        <Group
          gap="xs"
          className={classes.filters}
          role="radiogroup"
          aria-label="Filter speakers by topic"
        >
          <Chip value="all">All topics</Chip>
          {TOPICS.map((item) => (
            <Chip key={item.value} value={item.value}>
              {item.label}
            </Chip>
          ))}
        </Group>
      </Chip.Group>

      <Text size="sm" mt="sm" aria-live="polite">
        {topic === 'all'
          ? `Showing all ${SPEAKERS.length} speakers`
          : `${visible.length} ${visible.length === 1 ? 'speaker' : 'speakers'} talking about ${
              TOPICS.find((item) => item.value === topic)?.label
            }`}
      </Text>

      <div className={classes.grid}>
        {visible.map((speaker) => (
          <SpeakerCard key={speaker.id} speaker={speaker} onOpen={openSpeaker} />
        ))}
      </div>
    </section>
  );
}
