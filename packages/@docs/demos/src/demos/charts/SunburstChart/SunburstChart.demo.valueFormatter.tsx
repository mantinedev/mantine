import { SunburstChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { salesData as data, salesDataCode as dataCode } from './_data';

const code = `
import { SunburstChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Sales by category · October 2026</Text>
      <SunburstChart
        data={data}
        valueFormatter={(value) =>
          value.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
          })
        }
      />
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Sales by category · October 2026</Text>
      <SunburstChart
        data={data}
        valueFormatter={(value) =>
          value.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
          })
        }
      />
    </Stack>
  );
}

export const valueFormatter: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataCode, language: 'tsx' },
  ],
};
