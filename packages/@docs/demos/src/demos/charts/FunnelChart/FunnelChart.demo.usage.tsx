import { FunnelChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './_data';

const code = `
import { FunnelChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Checkout conversion</Text>
      <FunnelChart
        data={data}
        h={340}
        withLabels
        labelsPosition="inside"
        withLegend
        valueFormatter={(value) => value.toLocaleString('en-US')}
      />
      <Text size="sm" c="dimmed">50% of customers completed checkout</Text>
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Checkout conversion</Text>
      <FunnelChart
        data={data}
        h={340}
        withLabels
        labelsPosition="inside"
        withLegend
        valueFormatter={(value) => value.toLocaleString('en-US')}
      />
      <Text size="sm" c="dimmed">
        50% of customers completed checkout
      </Text>
    </Stack>
  );
}

export const usage: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
  centered: true,
  defaultExpanded: false,
};
