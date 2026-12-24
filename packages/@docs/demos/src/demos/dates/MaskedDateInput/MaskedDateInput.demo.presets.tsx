import dayjs from 'dayjs';
import { MaskedDateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import dayjs from 'dayjs';
import { MaskedDateInput } from '@mantine/dates';

function Demo() {
  const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

  return (
    <MaskedDateInput
      label="Appointment"
      withTime
      presets={[
        { label: 'Tomorrow at 9 AM', value: \`\${tomorrow} 09:00:00\` },
        { label: 'Tomorrow at 2 PM', value: \`\${tomorrow} 14:00:00\` },
        { label: 'Clear', value: null },
      ]}
    />
  );
}
`;

function Demo() {
  const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

  return (
    <MaskedDateInput
      label="Appointment"
      withTime
      presets={[
        { label: 'Tomorrow at 9 AM', value: `${tomorrow} 09:00:00` },
        { label: 'Tomorrow at 2 PM', value: `${tomorrow} 14:00:00` },
        { label: 'Clear', value: null },
      ]}
    />
  );
}

export const presets: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
