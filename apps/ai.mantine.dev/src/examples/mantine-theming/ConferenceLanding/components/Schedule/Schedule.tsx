import { useEffect, useRef, useState } from 'react';
import { SegmentedControl, Switch, useModal } from '@mantine/core';
import { ROOMS, type RoomId, SCHEDULED_TALKS_BY_ID } from '../../data/schedule';
import { SPEAKERS_BY_ID } from '../../data/speakers';
import { useScheduleFocus } from '../../lib/schedule-focus';
import { useSavedTalks } from '../../lib/use-saved-talks';
import { SectionHead } from '../SectionHead/SectionHead';
import { SpeakerDetails } from '../SpeakerDetails/SpeakerDetails';
import { SavedTalks } from './SavedTalks';
import { Timeline } from './Timeline';
import classes from './Schedule.module.css';

export function Schedule() {
  const [room, setRoom] = useState<RoomId>('main');
  const [savedOnly, setSavedOnly] = useState(false);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const { saved, toggle } = useSavedTalks();
  const { focusTalk, handlerRef } = useScheduleFocus();
  const modal = useModal({ size: 'lg', fullScreenBelow: 'xs' });
  const pendingScroll = useRef<{ id: string; room: RoomId } | null>(null);
  const highlightTimeout = useRef(0);

  useEffect(() => {
    handlerRef.current = (id: string) => {
      const slot = SCHEDULED_TALKS_BY_ID[id];
      pendingScroll.current = { id: slot.id, room: slot.room };
      setSavedOnly(false);
      setRoom(slot.room);
      setHighlighted(slot.id);
      window.clearTimeout(highlightTimeout.current);
      highlightTimeout.current = window.setTimeout(() => setHighlighted(null), 2400);
    };
    return () => {
      handlerRef.current = null;
      window.clearTimeout(highlightTimeout.current);
    };
  }, [handlerRef]);

  // Runs after the render that switched the room and the filter, so the talk is visible
  useEffect(() => {
    const target = pendingScroll.current;
    if (!target || savedOnly || room !== target.room) {
      return;
    }
    const node = document.getElementById(`talk-${target.id}`);
    pendingScroll.current = null;
    node?.scrollIntoView({ block: 'center' });
    // The closing modal returns focus to the button that opened it, move it to the talk afterwards
    window.setTimeout(() => node?.focus({ preventScroll: true }), 350);
  });

  const openTalk = (id: string) => {
    const speaker = SPEAKERS_BY_ID[id];
    modal.open({
      title: speaker.name,
      children: (
        <SpeakerDetails
          speaker={speaker}
          onShowInSchedule={(talkId) => {
            modal.close();
            focusTalk(talkId);
          }}
        />
      ),
    });
  };

  const slotProps = { saved, highlighted, onToggleSaved: toggle, onOpen: openTalk };

  return (
    <section className={classes.root} id="schedule" aria-labelledby="schedule-title">
      <SectionHead
        id="schedule-title"
        kicker="One day, two rooms"
        title="Plan your day"
        description="Talks run in parallel in the Main hall and the Fjord room, 30 minutes each. Star the ones you want and they stay in My schedule on this device."
      />

      <div className={classes.toolbar}>
        <Switch
          checked={savedOnly}
          onChange={(event) => setSavedOnly(event.currentTarget.checked)}
          label={`Show only My schedule (${saved.length})`}
          size="md"
        />
        {!savedOnly && (
          <SegmentedControl
            hiddenFrom="sm"
            fullWidth
            w="100%"
            aria-label="Room"
            value={room}
            onChange={(value) => setRoom(value as RoomId)}
            data={ROOMS}
          />
        )}
      </div>

      {savedOnly ? <SavedTalks {...slotProps} /> : <Timeline room={room} {...slotProps} />}
    </section>
  );
}
