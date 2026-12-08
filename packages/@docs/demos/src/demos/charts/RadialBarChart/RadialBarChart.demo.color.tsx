import { RadialBarChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { activityData, activityDataCode } from './_data';

const code = (props: any) => `
import { RadialBarChart } from '@mantine/charts';
import { Stack, Text } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Stack align="center">
      <Text fw={500}>Daily steps</Text>
      <RadialBarChart
        data={data.slice(0, 1).map((item) => ({ ...item, color: '${props.color}' }))}
        dataKey="value"
        domain={[0, 100]}
        valueFormatter={(value) => \`\${value}%\`}
        h={220}
        w={220}
        barSize={24}
        radialBarChartProps={{ innerRadius: '65%', outerRadius: '90%' }}
      />
      <Text size="sm">{data[0].description} ({data[0].value}%)</Text>
    </Stack>
  );
}
`;

function Wrapper(props: any) {
  return (
    <Stack align="center">
      <Text fw={500}>Daily steps</Text>
      <RadialBarChart
        data={activityData.slice(0, 1).map((item) => ({ ...item, color: props.color }))}
        dataKey="value"
        domain={[0, 100]}
        valueFormatter={(value) => `${value}%`}
        h={220}
        w={220}
        barSize={24}
        radialBarChartProps={{ innerRadius: '65%', outerRadius: '90%' }}
      />
      <Text size="sm">
        {activityData[0].description} ({activityData[0].value}%)
      </Text>
    </Stack>
  );
}

export const color: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: activityDataCode, language: 'tsx' },
  ],
  centered: true,
  controls: [{ type: 'color', prop: 'color', initialValue: 'pink.6', libraryValue: null }],
};
