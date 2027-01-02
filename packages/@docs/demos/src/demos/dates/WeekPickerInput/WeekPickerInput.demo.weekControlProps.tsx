import { WeekPickerInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { WeekPickerInput } from '@mantine/dates';

function Demo() {
  return (
    <WeekPickerInput
      label="Pick week"
      placeholder="Pick week"
      defaultDate="2026-05-01"
      getWeekControlProps={(weekStart) => ({
        'aria-label': \`Select week starting on \${weekStart}\`,
        disabled: weekStart === '2026-05-11',
      })}
    />
  );
}
`;

function Demo() {
  return (
    <WeekPickerInput
      label="Pick week"
      placeholder="Pick week"
      defaultDate="2026-05-01"
      getWeekControlProps={(weekStart) => ({
        'aria-label': `Select week starting on ${weekStart}`,
        disabled: weekStart === '2026-05-11',
      })}
    />
  );
}

export const weekControlProps: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
