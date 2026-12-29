import dayjs from 'dayjs';
import { QuarterPickerInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import dayjs from 'dayjs';
import { QuarterPickerInput } from '@mantine/dates';

function Demo() {
  return (
    <QuarterPickerInput
      label="Pick quarter"
      placeholder="Pick quarter"
      defaultDate="2026-01-01"
      getQuarterControlProps={(date) => ({ disabled: dayjs(date).month() === 9 })}
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}
    />
  );
}
`;

function Demo() {
  return (
    <QuarterPickerInput
      label="Pick quarter"
      placeholder="Pick quarter"
      defaultDate="2026-01-01"
      getQuarterControlProps={(date) => ({ disabled: dayjs(date).month() === 9 })}
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}
    />
  );
}

export const controlProps: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
