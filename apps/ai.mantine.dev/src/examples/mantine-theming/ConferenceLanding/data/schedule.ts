export type RoomId = 'main' | 'fjord';
export type BreakKind = 'doors' | 'coffee' | 'lunch' | 'lightning' | 'party';

export const ROOMS: { value: RoomId; label: string }[] = [
  { value: 'main', label: 'Main hall' },
  { value: 'fjord', label: 'Fjord room' },
];

export const ROOM_LABELS: Record<RoomId, string> = { main: 'Main hall', fjord: 'Fjord room' };

export interface ScheduledTalk {
  /** Same as the speaker id, one talk per speaker */
  id: string;
  start: number;
  end: number;
  room: RoomId;
  keynote?: 'Opening keynote' | 'Closing keynote';
}

export type ScheduleRow =
  | { kind: 'keynote'; start: number; end: number; talk: ScheduledTalk }
  | { kind: 'parallel'; start: number; end: number; talks: Record<RoomId, ScheduledTalk> }
  | {
      kind: 'break';
      start: number;
      end: number | null;
      type: BreakKind;
      title: string;
      description: string;
      place: string;
    };

const t = (hours: number, minutes = 0) => hours * 60 + minutes;

function parallel(start: number, main: string, fjord: string): ScheduleRow {
  const end = start + 30;
  return {
    kind: 'parallel',
    start,
    end,
    talks: {
      main: { id: main, start, end, room: 'main' },
      fjord: { id: fjord, start, end, room: 'fjord' },
    },
  };
}

export const SCHEDULE: ScheduleRow[] = [
  {
    kind: 'break',
    type: 'doors',
    start: t(8, 30),
    end: t(9, 15),
    title: 'Doors open',
    description: 'Pick up your badge, have breakfast and find a seat.',
    place: 'Foyer',
  },
  {
    kind: 'keynote',
    start: t(9, 15),
    end: t(10),
    talk: {
      id: 'ingrid-solberg',
      start: t(9, 15),
      end: t(10),
      room: 'main',
      keynote: 'Opening keynote',
    },
  },
  parallel(t(10), 'amara-okafor', 'erik-lindqvist'),
  {
    kind: 'break',
    type: 'coffee',
    start: t(10, 30),
    end: t(11),
    title: 'Coffee break',
    description: 'Coffee from a Grünerløkka roaster and cinnamon buns.',
    place: 'Foyer',
  },
  parallel(t(11), 'mateo-alvarez', 'sofia-marchetti'),
  parallel(t(11, 30), 'hanna-virtanen', 'jonas-berg'),
  {
    kind: 'break',
    type: 'lunch',
    start: t(12),
    end: t(13),
    title: 'Lunch',
    description: 'Warm lunch with vegetarian, vegan and gluten-free options.',
    place: 'Harbour deck',
  },
  parallel(t(13), 'priya-raman', 'lars-haugen'),
  parallel(t(13, 30), 'kwame-mensah', 'yuki-tanaka'),
  {
    kind: 'break',
    type: 'coffee',
    start: t(14),
    end: t(14, 30),
    title: 'Coffee break',
    description: 'Coffee, fruit and the sponsor booths.',
    place: 'Foyer',
  },
  {
    kind: 'break',
    type: 'lightning',
    start: t(14, 30),
    end: t(15, 30),
    title: 'Lightning talks',
    description:
      'Six talks of eight minutes each, chosen from attendee proposals a month before the day.',
    place: 'Main hall',
  },
  {
    kind: 'keynote',
    start: t(15, 45),
    end: t(16, 30),
    talk: {
      id: 'oskar-nilsen',
      start: t(15, 45),
      end: t(16, 30),
      room: 'main',
      keynote: 'Closing keynote',
    },
  },
  {
    kind: 'break',
    type: 'party',
    start: t(19),
    end: null,
    title: 'After-party',
    description: 'Food, drinks and a DJ by the water. Bring your badge.',
    place: 'Bryggehallen rooftop',
  },
];

export const SCHEDULED_TALKS: ScheduledTalk[] = SCHEDULE.flatMap((row) => {
  if (row.kind === 'keynote') {
    return [row.talk];
  }
  if (row.kind === 'parallel') {
    return [row.talks.main, row.talks.fjord];
  }
  return [];
});

export const SCHEDULED_TALKS_BY_ID = Object.fromEntries(
  SCHEDULED_TALKS.map((talk) => [talk.id, talk])
) as Record<string, ScheduledTalk>;
