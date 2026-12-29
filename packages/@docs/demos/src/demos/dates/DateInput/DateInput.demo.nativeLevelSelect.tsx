import { DateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DateInput } from '@mantine/dates';

function Demo() {
  return (
    <DateInput
      label="Date input"
      placeholder="Pick date"
      withNativeLevelSelect
      popoverProps={{ withinPortal: false }}
      attributes={{
        calendarHeaderSelect: {
          onMouseDownCapture: (event: React.MouseEvent) => event.stopPropagation(),
        },
      }}
    />
  );
}
`;

function Demo() {
  return (
    <DateInput
      label="Date input"
      placeholder="Pick date"
      withNativeLevelSelect
      popoverProps={{ withinPortal: false }}
      attributes={{
        calendarHeaderSelect: {
          onMouseDownCapture: (event: React.MouseEvent) => event.stopPropagation(),
        },
      }}
    />
  );
}

export const nativeLevelSelect: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
