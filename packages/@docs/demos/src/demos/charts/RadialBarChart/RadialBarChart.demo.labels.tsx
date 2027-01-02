import { RadialBarChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { learningData as data, learningDataCode } from './_data';

const code = `
import { RadialBarChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack>
      <Text fw={500} ta="center">Your learning plan</Text>
      <RadialBarChart
        data={data}
        dataKey="value"
        domain={[0, 100]}
        valueFormatter={(value) => \`\${value}%\`}
        h={300}
        withLegend
        withLabels
        radialBarChartProps={{ innerRadius: '35%', outerRadius: '90%' }}
      />
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack>
      <Text fw={500} ta="center">
        Your learning plan
      </Text>
      <RadialBarChart
        data={data}
        dataKey="value"
        domain={[0, 100]}
        valueFormatter={(value) => `${value}%`}
        h={300}
        withLegend
        withLabels
        radialBarChartProps={{ innerRadius: '35%', outerRadius: '90%' }}
      />
    </Stack>
  );
}

export const labels: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: learningDataCode, language: 'tsx' },
  ],
};
