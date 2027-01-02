import { WeekView } from '@mantine/schedule';
import { MantineDemo } from '@mantinex/demo';
import { regularEvents, dataCode } from './_data';

const code = `
import { WeekView } from '@mantine/schedule';
import { events } from './data';

function Demo() {
  return (
    <WeekView
      date={new Date()}
      events={events}
      startTime="08:00:00"
      endTime="18:00:00"
      intervalMinutes={30}
      slotLabelInterval={30}
      slotHeight={120}
    />
  );
}
`;

function Demo() {
  return (
    <WeekView
      date={new Date()}
      events={regularEvents}
      startTime="08:00:00"
      endTime="18:00:00"
      intervalMinutes={30}
      slotLabelInterval={30}
      slotHeight={120}
    />
  );
}

export const slotLabelInterval: MantineDemo = {
  defaultExpanded: false,
  type: 'code',
  component: Demo,
  code: [
    { code, fileName: 'Demo.tsx', language: 'tsx' },
    { code: dataCode, fileName: 'data.ts', language: 'tsx' },
  ],
};
