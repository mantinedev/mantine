import { Fragment } from 'react';
import { formatTime } from '../../data/event';
import { ROOMS, type RoomId, SCHEDULE } from '../../data/schedule';
import { BreakSlot } from '../BreakSlot/BreakSlot';
import { TalkSlot } from '../TalkSlot/TalkSlot';
import classes from './Schedule.module.css';

export interface SlotListProps {
  saved: string[];
  highlighted: string | null;
  onToggleSaved: (id: string) => void;
  onOpen: (id: string) => void;
}

interface TimelineProps extends SlotListProps {
  room: RoomId;
}

export function Timeline({ room, saved, highlighted, onToggleSaved, onOpen }: TimelineProps) {
  const slotProps = (id: string) => ({
    saved: saved.includes(id),
    highlighted: highlighted === id,
    onToggleSaved,
    onOpen,
  });

  return (
    <div className={classes.grid} data-room={room}>
      <span aria-hidden />
      {ROOMS.map((item) => (
        <div key={item.value} className={classes.roomHead}>
          {item.label}
        </div>
      ))}

      {SCHEDULE.map((row) => (
        <Fragment key={row.start}>
          <div className={classes.time}>{formatTime(row.start)}</div>
          {row.kind === 'break' && (
            <div className={classes.span}>
              <BreakSlot
                type={row.type}
                title={row.title}
                description={row.description}
                place={row.place}
              />
            </div>
          )}
          {row.kind === 'keynote' && (
            <div className={classes.span}>
              <TalkSlot slot={row.talk} {...slotProps(row.talk.id)} />
            </div>
          )}
          {row.kind === 'parallel' &&
            ROOMS.map((item) => (
              <div key={item.value} className={classes.cell} data-room={item.value}>
                <TalkSlot
                  slot={row.talks[item.value]}
                  withRoom
                  {...slotProps(row.talks[item.value].id)}
                />
              </div>
            ))}
        </Fragment>
      ))}
    </div>
  );
}
