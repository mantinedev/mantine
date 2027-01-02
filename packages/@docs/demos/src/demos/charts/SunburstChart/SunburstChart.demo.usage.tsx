import { SunburstChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './_data';

const code = `
import { SunburstChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Storage usage</Text>
      <SunburstChart data={data} withLegend valueFormatter={(value) => \`\${value} GB\`} />
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Storage usage</Text>
      <SunburstChart data={data} withLegend valueFormatter={(value) => `${value} GB`} />
    </Stack>
  );
}

export const usage: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
