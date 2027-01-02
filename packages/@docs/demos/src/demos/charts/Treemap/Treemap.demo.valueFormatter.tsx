import { Treemap } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { salesData as data, salesDataCode as dataCode } from './_data';

const code = `
import { Treemap } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack>
      <Text fw={500}>Sales by product · October 2026</Text>
      <Treemap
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
    <Stack>
      <Text fw={500}>Sales by product · October 2026</Text>
      <Treemap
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
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
