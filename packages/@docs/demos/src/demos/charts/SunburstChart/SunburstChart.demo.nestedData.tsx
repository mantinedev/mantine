import { SunburstChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { nestedData as data, nestedDataCode as dataCode } from './_data';

const code = `
import { SunburstChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Project storage breakdown</Text>
      <SunburstChart data={data} withLegend valueFormatter={(value) => \`\${value} GB\`} />
      <Text size="sm" c="dimmed" ta="center">
        client-app/node_modules uses 24 GB of the 48 GB in Projects
      </Text>
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Project storage breakdown</Text>
      <SunburstChart data={data} withLegend valueFormatter={(value) => `${value} GB`} />
      <Text size="sm" c="dimmed" ta="center">
        client-app/node_modules uses 24 GB of the 48 GB in Projects
      </Text>
    </Stack>
  );
}

export const nestedData: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataCode, language: 'tsx' },
  ],
};
