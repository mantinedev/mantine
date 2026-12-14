import { Treemap } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './_data';

const code = `
import { Treemap } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack>
      <div>
        <Text fw={500}>JavaScript bundle size</Text>
        <Text size="sm" c="dimmed">Illustrative build · minified size</Text>
      </div>
      <Treemap data={data} valueFormatter={(value) => \`\${value} KB\`} />
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack>
      <div>
        <Text fw={500}>JavaScript bundle size</Text>
        <Text size="sm" c="dimmed">
          Illustrative build · minified size
        </Text>
      </div>
      <Treemap data={data} valueFormatter={(value) => `${value} KB`} />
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
};
