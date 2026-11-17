import { Treemap } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { nestedData as data, nestedDataCode } from './_data';

const code = `
import { Treemap } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack>
      <div>
        <Text fw={500}>Bundle size by chunk</Text>
        <Text size="sm" c="dimmed">Illustrative build · minified size</Text>
      </div>
      <Treemap data={data} withLegend valueFormatter={(value) => \`\${value} KB\`} />
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack>
      <div>
        <Text fw={500}>Bundle size by chunk</Text>
        <Text size="sm" c="dimmed">
          Illustrative build · minified size
        </Text>
      </div>
      <Treemap data={data} withLegend valueFormatter={(value) => `${value} KB`} />
    </Stack>
  );
}

export const nestedData: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: nestedDataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
